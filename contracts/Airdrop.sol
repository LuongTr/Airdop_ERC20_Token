// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/*
    Ownable: cung cấp biến owner và modifier onlyOwner
    -> Dùng để giới hạn chỉ admin mới được gọi một số hàm
*/
import "@openzeppelin/contracts/access/Ownable.sol";

/*
    IERC20: giao diện của token ERC20
    -> Dùng để tương tác với token có sẵn (transfer, balanceOf, ...)
    -> Không dùng ERC20 vì ERC20 là contract triển khai để tạo token mới,
       còn ở đây ta chỉ tương tác với token đã deploy ở ngoài.
*/
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract Airdrop is Ownable {
    // Token ERC20 sẽ được airdrop
    IERC20 public token;

    // Số lượng token mà mỗi user được claim
    mapping(address => uint256) public airdropAmounts;

    // Tránh claim nhiều lần
    mapping(address => bool) public hasClaimed;

    event TokenAddressUpdated(address indexed newToken);
    event AirdropAmountSet(address indexed user, uint256 amount);
    event AirdropClaimed(address indexed user, uint256 amount);
    event Withdraw(address indexed to, uint256 amount);

    // Truyền địa chỉ token ERC20 ngay khi deploy contract
    constructor(address _token) Ownable(msg.sender) {
        require(_token != address(0), "Invalid token address");
        token = IERC20(_token);
    }

    // ----- Admin function: thay token nếu cần -----
    function setTokenAddress(address _token) external onlyOwner {
        require(_token != address(0), "Invalid token address");
        token = IERC20(_token);
        emit TokenAddressUpdated(_token);
    }

    // ----- Admin function: set số token cho 1 user -----
    function setAirdropAmount(address _user, uint256 _amount) external onlyOwner {
        require(_user != address(0), "Invalid user address");
        airdropAmounts[_user] = _amount;
        emit AirdropAmountSet(_user, _amount);
    }

    // ----- Admin function: set hàng loạt user + amount (batch) -----
    // _users và _amounts phải tương ứng 1-1

    // function setAirdropAmounts(
    //     address[] calldata _users,
    //     uint256[] calldata _amounts
    // ) external onlyOwner {
    //     require(_users.length == _amounts.length, "Length mismatch");
    //     for (uint256 i = 0; i < _users.length; i++) {
    //         require(_users[i] != address(0), "Invalid user address");
    //         airdropAmounts[_users[i]] = _amounts[i];
    //         emit AirdropAmountSet(_users[i], _amounts[i]);
    //     }
    // }

    // ----- User function: tự claim token -----
    function claim() external {
        uint256 amount = airdropAmounts[msg.sender];
        require(amount > 0, "No tokens to claim");           // Kiểm tra có được nhận hay không
        require(!hasClaimed[msg.sender], "Already claimed"); // Kiểm tra đã claim chưa

        hasClaimed[msg.sender] = true;                       // Đánh dấu đã claim
        token.transfer(msg.sender, amount);                  // Gửi token cho user

        emit AirdropClaimed(msg.sender, amount);
    }

    // ----- Admin function: withdraw token còn dư về ví owner -----
    function withdrawToken(uint256 _amount) external onlyOwner {
        require(_amount > 0, "Amount must be > 0");
        uint256 balance = token.balanceOf(address(this));
        require(balance >= _amount, "Insufficient balance");
        token.transfer(owner(), _amount);
        emit Withdraw(owner(), _amount);
    }

    // ----- Admin function: withdraw ETH nếu contract có ETH -----
    // function withdrawETH(uint256 _amount) external onlyOwner {
    //     require(_amount > 0, "Amount must be > 0");
    //     uint256 balance = address(this).balance;
    //     require(balance >= _amount, "Insufficient ETH");
    //     payable(owner()).transfer(_amount);
    //     emit Withdraw(owner(), _amount);
    // }

    // ----- Cho phép contract nhận ETH -----
    //receive() external payable {}
}
