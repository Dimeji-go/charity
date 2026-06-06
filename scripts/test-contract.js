const { ethers } = require("ethers");

const CONTRACT_ADDRESS = "0x5c099979212Cd7A9851752BF7E1bAA02B3AC8996";

const CONTRACT_ABI = [
  "function owner() view returns (address)",
  "function totalDonations() view returns (uint256)",
  "function totalDonors() view returns (uint256)",
  "function getDonationCount() view returns (uint256)",
  "function getSpendingCount() view returns (uint256)",
  "function getContractBalance() view returns (uint256)",
];

async function runTests() {
  console.log("🔍 Testing Donation Contract on Sepolia...\n");

  // Working public RPC URLs - tries multiple in case one is down
  const RPC_URLS = [
    "https://sepolia.drpc.org",
    "https://rpc-sepolia.rockx.com",
    "https://sepolia.gateway.tenderly.co",
    "https://ethereum-sepolia-rpc.publicnode.com",
    "https://1rpc.io/sepolia",
  ];

  let provider = null;

  for (const url of RPC_URLS) {
    try {
      provider = new ethers.JsonRpcProvider(url);
      // Test the connection
      await provider.getBlockNumber();
      console.log(`✅ Connected via: ${url}\n`);
      break;
    } catch (error) {
      console.log(`❌ Failed: ${url}`);
      provider = null;
    }
  }

  if (!provider) {
    console.log("\n❌ All RPC URLs failed. Check your internet connection.");
    process.exit(1);
  }

  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    CONTRACT_ABI,
    provider
  );

  let passed = 0;
  let failed = 0;

  // Test 1: Contract has owner
  try {
    const owner = await contract.owner();
    console.log(`✅ Test 1 PASSED: Owner = ${owner}`);
    passed++;
  } catch (error) {
    console.log(`❌ Test 1 FAILED: ${error.message}`);
    failed++;
  }

  // Test 2: Total donations
  try {
    const total = await contract.totalDonations();
    console.log(
      `✅ Test 2 PASSED: Total donations = ${ethers.formatEther(total)} ETH`
    );
    passed++;
  } catch (error) {
    console.log(`❌ Test 2 FAILED: ${error.message}`);
    failed++;
  }

  // Test 3: Total donors
  try {
    const donors = await contract.totalDonors();
    console.log(`✅ Test 3 PASSED: Total donors = ${donors.toString()}`);
    passed++;
  } catch (error) {
    console.log(`❌ Test 3 FAILED: ${error.message}`);
    failed++;
  }

  // Test 4: Donation count
  try {
    const count = await contract.getDonationCount();
    console.log(`✅ Test 4 PASSED: Donation count = ${count.toString()}`);
    passed++;
  } catch (error) {
    console.log(`❌ Test 4 FAILED: ${error.message}`);
    failed++;
  }

  // Test 5: Spending count
  try {
    const count = await contract.getSpendingCount();
    console.log(`✅ Test 5 PASSED: Spending count = ${count.toString()}`);
    passed++;
  } catch (error) {
    console.log(`❌ Test 5 FAILED: ${error.message}`);
    failed++;
  }

  // Test 6: Contract balance
  try {
    const balance = await contract.getContractBalance();
    console.log(
      `✅ Test 6 PASSED: Contract balance = ${ethers.formatEther(balance)} ETH`
    );
    passed++;
  } catch (error) {
    console.log(`❌ Test 6 FAILED: ${error.message}`);
    failed++;
  }

  console.log(
    `\n📊 Results: ${passed} passed, ${failed} failed out of ${
      passed + failed
    } tests`
  );
}

runTests().catch(console.error);
