// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DecentralizedDonation {
    address public owner;

    struct Donation {
        address donor;
        string name;
        string message;
        uint256 amount;
        uint256 timestamp;
    }

    struct Spending {
        uint256 amount;
        string cause;
        uint256 timestamp;
    }

    Donation[] public donations;
    Spending[] public spendings;
    
    // Track donations per address
    mapping(address => Donation[]) public donorDonations;
    mapping(address => uint256) public totalDonatedByAddress;
    
    // Stats
    uint256 public totalDonations;
    uint256 public totalDonors;
    address[] public uniqueDonors;
    mapping(address => bool) public isDonor;

    event Donated(
        address indexed donor,
        string name,
        uint256 amount,
        string message,
        uint256 timestamp
    );

    event Spent(
        uint256 amount,
        string cause,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function donate(string memory _name, string memory _message) public payable {
        require(msg.value > 0, "Donation must be greater than 0");
        require(bytes(_name).length > 0, "Name is required");

        Donation memory newDonation = Donation({
            donor: msg.sender,
            name: _name,
            message: _message,
            amount: msg.value,
            timestamp: block.timestamp
        });

        donations.push(newDonation);
        donorDonations[msg.sender].push(newDonation);
        totalDonatedByAddress[msg.sender] += msg.value;
        totalDonations += msg.value;

        if (!isDonor[msg.sender]) {
            isDonor[msg.sender] = true;
            uniqueDonors.push(msg.sender);
            totalDonors++;
        }

        emit Donated(msg.sender, _name, msg.value, _message, block.timestamp);
    }

    function spendForCause(uint256 _amount, string memory _cause) public onlyOwner {
        require(_amount > 0, "Amount must be greater than 0");
        require(bytes(_cause).length > 0, "Cause is required");
        require(address(this).balance >= _amount, "Insufficient balance");

        Spending memory newSpending = Spending({
            amount: _amount,
            cause: _cause,
            timestamp: block.timestamp
        });

        spendings.push(newSpending);

        // Transfer the ETH to owner
        payable(owner).transfer(_amount);

        emit Spent(_amount, _cause, block.timestamp);
    }

    // View functions for frontend
    function getDonationCount() public view returns (uint256) {
        return donations.length;
    }

    function getSpendingCount() public view returns (uint256) {
        return spendings.length;
    }

    function getDonorDonations(address _donor) public view returns (Donation[] memory) {
        return donorDonations[_donor];
    }

    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    // Fallback function to receive ETH
    receive() external payable {}
}
