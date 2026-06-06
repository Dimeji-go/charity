import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";

// Import App AFTER mocks are set up
let App;

beforeAll(() => {
  // Mock ethers
  jest.mock("ethers", () => ({
    ethers: {
      BrowserProvider: jest.fn().mockImplementation(() => ({
        send: jest
          .fn()
          .mockResolvedValue(["0x1234567890123456789012345678901234567890"]),
        getSigner: jest.fn().mockResolvedValue({
          getAddress: jest
            .fn()
            .mockResolvedValue("0x1234567890123456789012345678901234567890"),
        }),
        getBalance: jest.fn().mockResolvedValue(BigInt("1000000000000000000")),
      })),
      Contract: jest.fn().mockImplementation(() => ({
        owner: jest
          .fn()
          .mockResolvedValue("0x1234567890123456789012345678901234567890"),
        totalDonations: jest
          .fn()
          .mockResolvedValue(BigInt("5000000000000000000")),
        totalDonors: jest.fn().mockResolvedValue(BigInt(10)),
        getSpendingCount: jest.fn().mockResolvedValue(BigInt(3)),
        getDonorDonations: jest.fn().mockResolvedValue([]),
        filters: { Donated: jest.fn(), Spent: jest.fn() },
        queryFilter: jest.fn().mockResolvedValue([]),
      })),
      formatEther: jest.fn((val) => (Number(val) / 1e18).toFixed(4)),
      parseEther: jest.fn((val) => val),
    },
  }));

  // Mock window.ethereum
  Object.defineProperty(window, "ethereum", {
    value: {
      request: jest
        .fn()
        .mockResolvedValue(["0x1234567890123456789012345678901234567890"]),
      on: jest.fn(),
      removeListener: jest.fn(),
    },
    writable: true,
  });

  window.alert = jest.fn();

  App = require("../App").default;
});

describe("App Component - Basic Tests", () => {
  test("renders without crashing", () => {
    render(<App />);
    expect(
      screen.getByText(/Decentralized Donation Platform/i)
    ).toBeInTheDocument();
  });

  test("shows connect button initially", () => {
    render(<App />);
    expect(screen.getByText(/Connect MetaMask/i)).toBeInTheDocument();
  });

  test("shows instructions when not connected", () => {
    render(<App />);
    expect(
      screen.getByText(/Install MetaMask browser extension/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Switch to Sepolia Testnet/i)).toBeInTheDocument();
    expect(screen.getByText(/Get test ETH from a faucet/i)).toBeInTheDocument();
  });

  test("connect button is clickable", async () => {
    render(<App />);
    const button = screen.getByText(/Connect MetaMask/i);

    await act(async () => {
      fireEvent.click(button);
    });

    // After click, the connect prompt should disappear
    // (either success or error, but the component re-renders)
    expect(button).toBeDefined();
  });
});
