import { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";

// Replace with your deployed contract address after deployment
// const CONTRACT_ADDRESS = "0x5c099979212Cd7A9851752BF7E1bAA02B3AC8996";
// use yours so you can test admin
const CONTRACT_ADDRESS = "0x5c099979212Cd7A9851752BF7E1bAA02B3AC8996";

// Replace with your contract ABI after compilation
const CONTRACT_ABI = [
  { type: "constructor", inputs: [], stateMutability: "nonpayable" },
  { type: "receive", stateMutability: "payable" },
  {
    type: "function",
    name: "donate",
    inputs: [
      { name: "_name", type: "string", internalType: "string" },
      { name: "_message", type: "string", internalType: "string" },
    ],
    outputs: [],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "donations",
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    outputs: [
      { name: "donor", type: "address", internalType: "address" },
      { name: "name", type: "string", internalType: "string" },
      { name: "message", type: "string", internalType: "string" },
      { name: "amount", type: "uint256", internalType: "uint256" },
      { name: "timestamp", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "donorDonations",
    inputs: [
      { name: "", type: "address", internalType: "address" },
      { name: "", type: "uint256", internalType: "uint256" },
    ],
    outputs: [
      { name: "donor", type: "address", internalType: "address" },
      { name: "name", type: "string", internalType: "string" },
      { name: "message", type: "string", internalType: "string" },
      { name: "amount", type: "uint256", internalType: "uint256" },
      { name: "timestamp", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getContractBalance",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getDonationCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getDonorDonations",
    inputs: [{ name: "_donor", type: "address", internalType: "address" }],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        internalType: "struct DecentralizedDonation.Donation[]",
        components: [
          { name: "donor", type: "address", internalType: "address" },
          { name: "name", type: "string", internalType: "string" },
          { name: "message", type: "string", internalType: "string" },
          { name: "amount", type: "uint256", internalType: "uint256" },
          { name: "timestamp", type: "uint256", internalType: "uint256" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getSpendingCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "isDonor",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "bool", internalType: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "spendForCause",
    inputs: [
      { name: "_amount", type: "uint256", internalType: "uint256" },
      { name: "_cause", type: "string", internalType: "string" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "spendings",
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    outputs: [
      { name: "amount", type: "uint256", internalType: "uint256" },
      { name: "cause", type: "string", internalType: "string" },
      { name: "timestamp", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalDonatedByAddress",
    inputs: [{ name: "", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalDonations",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalDonors",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "uniqueDonors",
    inputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "event",
    name: "Donated",
    inputs: [
      {
        name: "donor",
        type: "address",
        indexed: true,
        internalType: "address",
      },
      {
        name: "name",
        type: "string",
        indexed: false,
        internalType: "string",
      },
      {
        name: "amount",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "message",
        type: "string",
        indexed: false,
        internalType: "string",
      },
      {
        name: "timestamp",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "Spent",
    inputs: [
      {
        name: "amount",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
      {
        name: "cause",
        type: "string",
        indexed: false,
        internalType: "string",
      },
      {
        name: "timestamp",
        type: "uint256",
        indexed: false,
        internalType: "uint256",
      },
    ],
    anonymous: false,
  },
];

function App() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [isAdmin, setIsAdmin] = useState(false);
  const [contract, setContract] = useState(null);
  // eslint-disable-next-line
  const [provider, setProvider] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [isConnecting, setIsConnecting] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    totalDonations: "0",
    totalDonors: "0",
    causesSupported: "0",
  });

  // Donate form
  const [donateForm, setDonateForm] = useState({
    name: "",
    amount: "",
    message: "",
  });
  const [donateLoading, setDonateLoading] = useState(false);

  // Admin spend form
  const [spendForm, setSpendForm] = useState({
    amount: "",
    cause: "",
  });
  const [spendLoading, setSpendLoading] = useState(false);

  // Data
  const [allDonations, setAllDonations] = useState([]);
  const [userDonations, setUserDonations] = useState([]);
  const [allSpendings, setAllSpendings] = useState([]);
  const [donorAddresses, setDonorAddresses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Check if MetaMask is installed
  const checkMetaMask = () => {
    if (!window.ethereum) {
      alert("Please install MetaMask to use this dApp!");
      return false;
    }
    return true;
  };

  // Switch to Sepolia network
  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia chainId in hex
      });
      return true;
    } catch (switchError) {
      // If Sepolia network not added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0xaa36a7",
                chainName: "Sepolia Testnet",
                nativeCurrency: {
                  name: "SepoliaETH",
                  symbol: "SEP",
                  decimals: 18,
                },
                rpcUrls: ["https://sepolia.infura.io/v3/"],
                blockExplorerUrls: ["https://sepolia.etherscan.io/"],
              },
            ],
          });
          return true;
        } catch (addError) {
          alert("Failed to add Sepolia network to MetaMask");
          return false;
        }
      }
      alert("Failed to switch to Sepolia network");
      return false;
    }
  };

  // Connect wallet
  const connectWallet = async () => {
    if (!checkMetaMask()) return;

    try {
      setIsConnecting(true);

      // Ensure we're on Sepolia
      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      if (chainId !== "0xaa36a7") {
        const switched = await switchToSepolia();
        if (!switched) {
          setIsConnecting(false);
          return;
        }
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      // eslint-disable-next-line
      const accounts = await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setAccount(address);
      setProvider(provider);

      // Get balance
      const balanceWei = await provider.getBalance(address);
      const balanceEth = ethers.formatEther(balanceWei);
      setBalance(parseFloat(balanceEth).toFixed(4));

      // Initialize contract
      const donationContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );
      setContract(donationContract);

      // Check if admin
      const owner = await donationContract.owner();
      setIsAdmin(owner.toLowerCase() === address.toLowerCase());

      // Load initial data
      await fetchStats(donationContract);
      await fetchAllDonations(donationContract);
      await fetchAllSpendings(donationContract);
      await fetchDonorAddresses(donationContract);

      // Listen for account changes
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          window.location.reload();
        }
      });

      // Listen for network changes
      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });

      setIsConnecting(false);
    } catch (error) {
      console.error("Connection error:", error);
      alert("Failed to connect: " + error.message);
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance("0");
    setIsAdmin(false);
    setContract(null);
    setProvider(null);
    setActiveTab("home");
    setAllDonations([]);
    setUserDonations([]);
    setAllSpendings([]);
    setDonorAddresses([]);
  };

  // Fetch platform stats
  const fetchStats = async (contractInstance) => {
    try {
      const contractToUse = contractInstance || contract;
      if (!contractToUse) return;

      const totalDon = await contractToUse.totalDonations();
      const totalDonors = await contractToUse.totalDonors();
      const spendingCount = await contractToUse.getSpendingCount();

      setStats({
        totalDonations: ethers.formatEther(totalDon),
        totalDonors: totalDonors.toString(),
        causesSupported: spendingCount.toString(),
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Fetch all donations
  const fetchAllDonations = async (contractInstance) => {
    try {
      const contractToUse = contractInstance || contract;
      if (!contractToUse) return;

      setLoading(true);

      const filter = contractToUse.filters.Donated();
      const events = await contractToUse.queryFilter(filter);

      const donationsList = events.map((event) => ({
        donor: event.args.donor,
        name: event.args.name,
        amount: ethers.formatEther(event.args.amount),
        message: event.args.message,
        timestamp: new Date(
          Number(event.args.timestamp) * 1000
        ).toLocaleString(),
      }));

      setAllDonations(donationsList.reverse());
      setLoading(false);
    } catch (error) {
      console.error("Error fetching donations:", error);
      setLoading(false);
    }
  };

  // Fetch user's donations
  const fetchUserDonations = async () => {
    try {
      if (!contract || !account) return;

      const donations = await contract.getDonorDonations(account);
      const donationList = donations.map((donation) => ({
        donor: donation.donor,
        name: donation.name,
        amount: ethers.formatEther(donation.amount),
        message: donation.message,
        timestamp: new Date(Number(donation.timestamp) * 1000).toLocaleString(),
      }));

      setUserDonations(donationList.reverse());
    } catch (error) {
      console.error("Error fetching user donations:", error);
    }
  };

  // Fetch donor addresses (for admin)
  const fetchDonorAddresses = async (contractInstance) => {
    try {
      const contractToUse = contractInstance || contract;
      if (!contractToUse) return;

      const filter = contractToUse.filters.Donated();
      const events = await contractToUse.queryFilter(filter);

      const addresses = events.map((event) => event.args.donor);
      const uniqueAddresses = [...new Set(addresses)];

      setDonorAddresses(uniqueAddresses);
    } catch (error) {
      console.error("Error fetching donor addresses:", error);
    }
  };

  // Fetch all spendings
  const fetchAllSpendings = async (contractInstance) => {
    try {
      const contractToUse = contractInstance || contract;
      if (!contractToUse) return;

      const filter = contractToUse.filters.Spent();
      const events = await contractToUse.queryFilter(filter);

      const spendingList = events.map((event) => ({
        amount: ethers.formatEther(event.args.amount),
        cause: event.args.cause,
        timestamp: new Date(
          Number(event.args.timestamp) * 1000
        ).toLocaleString(),
      }));

      setAllSpendings(spendingList.reverse());
    } catch (error) {
      console.error("Error fetching spendings:", error);
    }
  };

  // Handle donation
  const handleDonate = async (e) => {
    e.preventDefault();
    if (!contract || !donateForm.name || !donateForm.amount) {
      alert("Please fill in name and amount");
      return;
    }

    try {
      setDonateLoading(true);
      const amountInWei = ethers.parseEther(donateForm.amount);

      const tx = await contract.donate(
        donateForm.name,
        donateForm.message || "",
        { value: amountInWei }
      );

      await tx.wait();

      alert("✅ Donation successful! Thank you for your contribution.");
      setDonateForm({ name: "", amount: "", message: "" });

      // Refresh data
      await fetchStats();
      await fetchAllDonations();
      await fetchUserDonations();
      await fetchDonorAddresses();
      setDonateLoading(false);
    } catch (error) {
      console.error("Donation error:", error);
      if (error.code === "ACTION_REJECTED") {
        alert("Transaction rejected by user");
      } else {
        alert("Donation failed: " + (error.reason || error.message));
      }
      setDonateLoading(false);
    }
  };

  // Handle admin spending
  const handleSpend = async (e) => {
    e.preventDefault();
    if (!contract || !spendForm.amount || !spendForm.cause) {
      alert("Please fill in amount and cause");
      return;
    }

    try {
      setSpendLoading(true);
      const amountInWei = ethers.parseEther(spendForm.amount);

      const tx = await contract.spendForCause(amountInWei, spendForm.cause);
      await tx.wait();

      alert("✅ Funds spent successfully!");
      setSpendForm({ amount: "", cause: "" });

      // Refresh data
      await fetchStats();
      await fetchAllSpendings();
      setSpendLoading(false);
    } catch (error) {
      console.error("Spending error:", error);
      if (error.code === "ACTION_REJECTED") {
        alert("Transaction rejected by user");
      } else {
        alert("Spending failed: " + (error.reason || error.message));
      }
      setSpendLoading(false);
    }
  };

  // Load user donations when tab changes
  useEffect(() => {
    if (account && contract && activeTab === "donate") {
      fetchUserDonations();
    }
    if (account && contract && activeTab === "donate" && isAdmin) {
      fetchDonorAddresses();
    }
    // eslint-disable-next-line
  }, [account, contract, activeTab, isAdmin]);

  const shortenAddress = (addr) => {
    if (!addr) return "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>💝 Decentralized Donation Platform</h1>

        <div className="wallet-section">
          {!account ? (
            <button
              onClick={connectWallet}
              className="connect-btn"
              disabled={isConnecting}
            >
              {isConnecting ? "⏳ Connecting..." : "🔌 Connect MetaMask"}
            </button>
          ) : (
            <div className="wallet-info">
              <span className="account-address">
                👤 {shortenAddress(account)}
              </span>
              <span className="account-balance">💰 {balance} ETH</span>
              <span className="admin-badge">
                {isAdmin ? "🔑 Admin" : "👤 Donor"}
              </span>
              <button onClick={disconnectWallet} className="disconnect-btn">
                Disconnect
              </button>
            </div>
          )}
        </div>
      </header>

      {account && (
        <>
          <nav className="tab-nav">
            <button
              className={activeTab === "home" ? "active" : ""}
              onClick={() => setActiveTab("home")}
            >
              🏠 Home
            </button>
            <button
              className={activeTab === "donate" ? "active" : ""}
              onClick={() => setActiveTab("donate")}
            >
              {isAdmin ? "🔑 Admin" : "💝 Donate"}
            </button>
            <button
              className={activeTab === "allDonations" ? "active" : ""}
              onClick={() => setActiveTab("allDonations")}
            >
              📋 All Donations
            </button>
            <button
              className={activeTab === "spendingTracker" ? "active" : ""}
              onClick={() => setActiveTab("spendingTracker")}
            >
              💸 Spending Tracker
            </button>
          </nav>

          <main className="tab-content">
            {/* Home Tab */}
            {activeTab === "home" && (
              <div className="home-tab">
                <div className="welcome-section">
                  <h2>Welcome to the Future of Giving</h2>
                  <p>Transparent donations powered by blockchain technology</p>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Donations</h3>
                    <p className="stat-value">
                      {parseFloat(stats.totalDonations).toFixed(4)} ETH
                    </p>
                  </div>
                  <div className="stat-card">
                    <h3>Total Donors</h3>
                    <p className="stat-value">{stats.totalDonors}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Causes Supported</h3>
                    <p className="stat-value">{stats.causesSupported}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Donate/Admin Tab */}
            {activeTab === "donate" && (
              <div className="donate-tab">
                {!isAdmin ? (
                  <>
                    {/* Donate Section */}
                    <div className="card">
                      <h2>Make a Donation</h2>
                      <form onSubmit={handleDonate}>
                        <div className="form-group">
                          <label>Your Name *</label>
                          <input
                            type="text"
                            placeholder="Enter your name"
                            value={donateForm.name}
                            onChange={(e) =>
                              setDonateForm({
                                ...donateForm,
                                name: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Amount (ETH) *</label>
                          <input
                            type="number"
                            step="0.001"
                            placeholder="0.01"
                            min="0.001"
                            value={donateForm.amount}
                            onChange={(e) =>
                              setDonateForm({
                                ...donateForm,
                                amount: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Message (Optional)</label>
                          <textarea
                            placeholder="Write a message of support..."
                            value={donateForm.message}
                            onChange={(e) =>
                              setDonateForm({
                                ...donateForm,
                                message: e.target.value,
                              })
                            }
                            maxLength={500}
                          />
                        </div>
                        <button
                          type="submit"
                          className="primary-btn"
                          disabled={donateLoading}
                        >
                          {donateLoading ? "⏳ Processing..." : "💝 Donate Now"}
                        </button>
                      </form>
                    </div>

                    {/* My Donations Section */}
                    <div className="card">
                      <h2>My Recent Donations</h2>
                      {userDonations.length === 0 ? (
                        <p className="empty-state">
                          No donations yet. Make your first donation!
                        </p>
                      ) : (
                        <div className="table-container">
                          <table>
                            <thead>
                              <tr>
                                <th>Amount (ETH)</th>
                                <th>Message</th>
                                <th>Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {userDonations.map((donation, index) => (
                                <tr key={index}>
                                  <td>{donation.amount}</td>
                                  <td>{donation.message || "-"}</td>
                                  <td>{donation.timestamp}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Admin Section */}
                    <div className="card">
                      <h2>Donor Addresses</h2>
                      {donorAddresses.length === 0 ? (
                        <p className="empty-state">No donors yet</p>
                      ) : (
                        <div className="table-container">
                          <table>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>Donor Address</th>
                              </tr>
                            </thead>
                            <tbody>
                              {donorAddresses.map((address, index) => (
                                <tr key={index}>
                                  <td>{index + 1}</td>
                                  <td>
                                    <a
                                      href={`https://sepolia.etherscan.io/address/${address}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="address-link"
                                    >
                                      {shortenAddress(address)}
                                    </a>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Spend for Cause Section */}
                    <div className="card">
                      <h2>Spend for Cause</h2>
                      <form onSubmit={handleSpend}>
                        <div className="form-group">
                          <label>Amount (ETH) *</label>
                          <input
                            type="number"
                            step="0.001"
                            placeholder="0.01"
                            min="0.001"
                            value={spendForm.amount}
                            onChange={(e) =>
                              setSpendForm({
                                ...spendForm,
                                amount: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Cause *</label>
                          <input
                            type="text"
                            placeholder="e.g., Buying school kits for 30 kids"
                            value={spendForm.cause}
                            onChange={(e) =>
                              setSpendForm({
                                ...spendForm,
                                cause: e.target.value,
                              })
                            }
                            required
                            maxLength={200}
                          />
                        </div>
                        <button
                          type="submit"
                          className="primary-btn admin-btn"
                          disabled={spendLoading}
                        >
                          {spendLoading
                            ? "⏳ Processing..."
                            : "💸 Spend for Cause"}
                        </button>
                      </form>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* All Donations Tab */}
            {activeTab === "allDonations" && (
              <div className="all-donations-tab">
                <div className="card">
                  <h2>All Donations</h2>
                  {loading ? (
                    <div className="loading">⏳ Loading donations...</div>
                  ) : allDonations.length === 0 ? (
                    <p className="empty-state">
                      No donations recorded yet. Be the first to donate!
                    </p>
                  ) : (
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Donor</th>
                            <th>Name</th>
                            <th>Amount (ETH)</th>
                            <th>Message</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allDonations.map((donation, index) => (
                            <tr key={index}>
                              <td>
                                <a
                                  href={`https://sepolia.etherscan.io/address/${donation.donor}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="address-link"
                                >
                                  {shortenAddress(donation.donor)}
                                </a>
                              </td>
                              <td>{donation.name}</td>
                              <td>{donation.amount}</td>
                              <td>{donation.message || "-"}</td>
                              <td>{donation.timestamp}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Spending Tracker Tab */}
            {activeTab === "spendingTracker" && (
              <div className="spending-tracker-tab">
                <div className="card">
                  <h2>Spending Tracker</h2>
                  <p className="subtitle">
                    Track how donations are being used for causes
                  </p>
                  {allSpendings.length === 0 ? (
                    <p className="empty-state">No spending recorded yet</p>
                  ) : (
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Amount (ETH)</th>
                            <th>Cause</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allSpendings.map((spending, index) => (
                            <tr key={index}>
                              <td>{spending.amount}</td>
                              <td>{spending.cause}</td>
                              <td>{spending.timestamp}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </>
      )}

      {!account && (
        <div className="connect-prompt">
          <h2>🌐 Connect Your Wallet to Get Started</h2>
          <p>Use MetaMask to connect to the Sepolia Testnet</p>
          <div className="instructions">
            <p>1. Install MetaMask browser extension</p>
            <p>2. Switch to Sepolia Testnet</p>
            <p>3. Get test ETH from a faucet</p>
            <p>4. Connect and start donating!</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
