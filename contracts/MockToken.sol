// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title MockToken - ERC20 Token dùng để test Airdrop
/// @notice Mint sẵn 1,000,000 token (18 decimals) cho người deploy
contract MockToken is ERC20 {
    constructor() ERC20("MockToken", "MTK") {
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }
}
