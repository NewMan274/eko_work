// app.js (Babel/JSX, no LucideReact needed)

// Uses globals provided by your script tags:
// - React, ReactDOM, Babel
// - lucide (from <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.js"></script>)

const { useState, useEffect } = React;

function PrivateAuctionDemo() {
  // --- State ---
  const [currentUser, setCurrentUser] = useState("Alice");
  const [userBid, setUserBid] = useState("");
  const [auctionEnded, setAuctionEnded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [bids, setBids] = useState([]);
  const [showPrivacyMode, setShowPrivacyMode] = useState(true);
  const [winner, setWinner] = useState(null);
  const [revealPhase, setRevealPhase] = useState(false);
  const [auctionRound, setAuctionRound] = useState(1);

  // --- Static data ---
  const users = ["Alice", "Bob", "Carol", "David", "Emma", "Frank", "Grace", "Henry", "Isabella", "Jake"];

  // Generate anonymous bidder IDs
  const generateAnonId = (index) => `Bidder_${String(index).padStart(3, '0')}`;
  const generateHashedWallet = () => `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;

  // Generate dynamic bid amounts based on auction round
  const generateBidAmount = (bidderIndex, round) => {
    // Base amounts for each bidder (consistent personality)
    const baseAmounts = [650, 780, 720, 690, 825, 750, 680, 890, 710];
    const baseAmount = baseAmounts[bidderIndex % baseAmounts.length];
    
    // Add variation based on auction round
    const variation = ((round - 1) * 50) + (Math.random() * 100 - 50);
    const newAmount = Math.max(500, Math.round(baseAmount + variation));
    
    return newAmount;
  };

  // Generate encrypted bids with dynamic amounts
  const generateEncryptedBids = () => {
    const timestamps = [
      "14:32:15", "14:33:42", "14:34:18", "14:35:05", "14:35:33",
      "14:36:12", "14:36:47", "14:37:21", "14:37:58"
    ];
    
    return Array.from({ length: 9 }, (_, index) => ({
      anonId: generateAnonId(index + 1),
      hashedWallet: generateHashedWallet(),
      encrypted: `${Math.random().toString(16).slice(2, 5)}...${Math.random().toString(16).slice(2, 6)}`,
      timestamp: timestamps[index],
      amount: generateBidAmount(index, auctionRound)
    }));
  };

  const [encryptedBids, setEncryptedBids] = useState(() => generateEncryptedBids());

  const auctionItem = {
    name: "Rare Digital Art NFT",
    description: "Exclusive 1/1 generative art piece",
    image: "🎨",
    startPrice: 500,
    minimumBid: 500,
  };

  // --- Timer ---
  useEffect(() => {
    if (auctionEnded) return;
    if (timeLeft <= 0) {
      endAuction();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, auctionEnded]);

  // --- Re-run Lucide after DOM updates so icons render ---
  useEffect(() => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }, [currentUser, userBid, auctionEnded, timeLeft, bids, showPrivacyMode, winner, revealPhase, encryptedBids]);

  // --- Helpers ---
  const randomHex = (len) =>
    Math.random().toString(16).slice(2, 2 + len).padEnd(len, "0");

  const placeBid = () => {
    const amt = parseFloat(userBid);
    if (!amt || amt < auctionItem.minimumBid) {
      alert(`Minimum bid is ${auctionItem.minimumBid}`);
      return;
    }

    const newBid = {
      anonId: generateAnonId(bids.length + encryptedBids.length + 1),
      hashedWallet: generateHashedWallet(),
      realUser: currentUser, // Only for demo winner reveal
      amount: amt,
      encrypted: `0x${randomHex(8)}...${randomHex(4)}`,
      timestamp: new Date().toLocaleTimeString(),
    };

    setBids((prev) => [...prev, newBid]);
    setUserBid("");
  };

  const endAuction = () => {
    setAuctionEnded(true);
    setRevealPhase(true);

    // Simulate confidential computation
    setTimeout(() => {
      const allBids = [...bids, ...encryptedBids];
      if (allBids.length > 0) {
        const top = allBids.reduce((max, b) => (b.amount > max.amount ? b : max), allBids[0]);
        setWinner(top);
      } else {
        setWinner(null);
      }
      setRevealPhase(false);
    }, 3000);
  };

  const resetAuction = () => {
    setAuctionEnded(false);
    setTimeLeft(30);
    setBids([]);
    setWinner(null);
    setRevealPhase(false);
    setShowPrivacyMode(true);
    
    // Generate new auction round with different bid amounts
    setAuctionRound(prev => prev + 1);
    setEncryptedBids(generateEncryptedBids());
  };

  // Official Arcium Logo SVG Component
  const ArciumLogo = () => (
    <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%' }}>
      {/* Left leg of the Arcium logo */}
      <path
        d="M 25 95 L 40 95 L 60 35 L 45 35 Z"
        fill="white"
      />
      {/* Right leg of the Arcium logo */}
      <path
        d="M 80 95 L 95 95 L 75 35 L 60 35 Z"
        fill="white"
      />
      {/* Inner left stroke */}
      <path
        d="M 40 85 L 50 85 L 60 55 L 55 55 Z"
        fill="white"
      />
      {/* Inner right stroke */}
      <path
        d="M 70 85 L 80 85 L 65 55 L 60 55 Z"
        fill="white"
      />
    </svg>
  );

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="brand">
            <div className="logo">
              <ArciumLogo />
            </div>
            <div>
              <h1>Private Auction House</h1>
              <p className="subtitle">Arcium Privacy Demo - Round {auctionRound}</p>
            </div>
          </div>

          <div className="controls">
            <div className="user-select">
              <i data-lucide="users"></i>
              <select
                value={currentUser}
                onChange={(e) => setCurrentUser(e.target.value)}
              >
                {users.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="privacy-toggle"
              onClick={() => setShowPrivacyMode((v) => !v)}
            >
              <i data-lucide={showPrivacyMode ? "eye" : "eye-off"}></i>
              {showPrivacyMode ? "Privacy ON" : "Privacy OFF"}
            </button>
          </div>
        </div>

        {/* Privacy Explanation */}
        <div className="privacy-info">
          <div className="privacy-header">
            <i data-lucide="lock"></i>
            <h3>Enhanced Privacy Features</h3>
          </div>
          <p>
            • User identities are anonymized during bidding • Wallet addresses are hashed and hidden
            • Bids are encrypted before submission • Winner determination through confidential computation
            • Each auction round features different bidding patterns
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Auction Section */}
        <div className="auction-section">
          <div className="item-display">
            <div className="item-image">
              <img src="./images/eko-nft.jpg" alt="nft-artwork" />
            </div>
            <h2>{auctionItem.name}</h2>
            <p className="item-desc">{auctionItem.description}</p>
            <p className="start-price">Starting Price: ${auctionItem.startPrice}</p>
            <p className="round-info">Auction Round: {auctionRound}</p>
          </div>

          {/* Auction Stats */}
          <div className="auction-stats">
            <div className="stat">
              <div className="stat-value">
                <i data-lucide="clock"></i>
                <span>{timeLeft}s</span>
              </div>
              <p>Time Left</p>
            </div>

            <div className="stat">
              <div className="stat-value">
                <i data-lucide="users"></i>
                <span>{bids.length + encryptedBids.length}</span>
              </div>
              <p>Anonymous Bids</p>
            </div>

            <div className="stat">
              <div className="stat-value">
                <i data-lucide="shield"></i>
                <span>PRIVATE</span>
              </div>
              <p>Identity Protected</p>
            </div>
          </div>

          {/* Bidding Interface */}
          {!auctionEnded && (
            <div className="bidding-area">
              <h3>Place Your Anonymous Bid (as {currentUser})</h3>
              <div className="bid-form">
                <input
                  type="number"
                  value={userBid}
                  onChange={(e) => setUserBid(e.target.value)}
                  placeholder={`Minimum bid: ${auctionItem.minimumBid}`}
                  min={auctionItem.minimumBid}
                />
                <button
                  className="bid-button"
                  onClick={placeBid}
                  disabled={!userBid || parseFloat(userBid) < auctionItem.minimumBid}
                >
                  Submit Anonymous Bid
                </button>
              </div>
              <p className="bid-note">
                <i data-lucide="user-x"></i>
                Your bid will be submitted anonymously - no one can trace it back to you
              </p>
            </div>
          )}

          {/* Results Area */}
          {auctionEnded && (
            <div className="results-area">
              {revealPhase ? (
                <div className="computing">
                  <i data-lucide="zap"></i>
                  <h3>Computing Winner...</h3>
                  <p>Processing encrypted bids through confidential computation</p>
                </div>
              ) : winner ? (
                <div className="winner-display">
                  <i data-lucide="trophy"></i>
                  <h3>Auction Round {auctionRound} Complete!</h3>
                  <p>
                    Winner: <span className="winner-name">
                      {winner.realUser || winner.anonId}
                    </span>
                  </p>
                  <p>
                    Winning Bid: <span className="winner-amount">${winner.amount}</span>
                  </p>
                  <button className="reset-button" onClick={resetAuction}>
                    Start New Auction Round
                  </button>
                </div>
              ) : (
                <div className="no-bids">
                  <p>No bids were placed in Round {auctionRound}</p>
                  <button className="reset-button" onClick={resetAuction}>
                    Start New Auction Round
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bids Panel */}
        <div className="bids-section">
          <div className="bids-header">
            <h3>Anonymous Bidders - Round {auctionRound} ({bids.length + encryptedBids.length} total)</h3>
            <div className="privacy-status">
              {showPrivacyMode ? (
                <>
                  <i data-lucide="lock"></i>
                  <span className="private">Fully Private</span>
                </>
              ) : (
                <>
                  <i data-lucide="unlock"></i>
                  <span className="public">Debug Mode</span>
                </>
              )}
            </div>
          </div>

          <div className="bids-list">
            {/* Pre-existing encrypted bids */}
            {encryptedBids.map((bid, index) => (
              <div key={`encrypted-${index}`} className="bid-item encrypted">
                <div className="bid-header">
                  <span className="bidder">{bid.anonId}</span>
                  <span className="wallet-hash">{bid.hashedWallet}</span>
                  <span className="timestamp">{bid.timestamp}</span>
                </div>
                {showPrivacyMode ? (
                  <div className="encrypted-bid">
                    <i data-lucide="lock"></i>
                    <span className="hash">{bid.encrypted}</span>
                  </div>
                ) : (
                  <div className="bid-details">
                    <span className="bid-amount">${bid.amount}</span>
                    <span className="round-indicator">R{auctionRound}</span>
                  </div>
                )}
              </div>
            ))}

            {/* Current user's bids */}
            {bids.map((bid, index) => (
              <div key={`user-${index}`} className="bid-item user">
                <div className="bid-header">
                  <span className="bidder">{bid.anonId}</span>
                  <span className="wallet-hash">{bid.hashedWallet}</span>
                  <span className="timestamp">{bid.timestamp}</span>
                  <span className="your-bid">← Your bid</span>
                </div>
                {showPrivacyMode ? (
                  <div className="encrypted-bid">
                    <i data-lucide="lock"></i>
                    <span className="hash">{bid.encrypted}</span>
                  </div>
                ) : (
                  <div className="bid-details">
                    <span className="bid-amount">${bid.amount}</span>
                    <span className="round-indicator">R{auctionRound}</span>
                  </div>
                )}
              </div>
            ))}

            {/* No-bids state */}
            {bids.length + encryptedBids.length === 0 && (
              <div className="no-bids-message">
                <i data-lucide="dollar-sign"></i>
                <p>No bids yet in Round {auctionRound}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Education Section */}
      <div className="education-section">
        <h3>🎓 Enhanced Privacy Features</h3>
        <div className="concepts-grid">
          <div className="concept">
            <h4>Identity Anonymization</h4>
            <p>
              All bidders are assigned anonymous IDs (Bidder_001, etc.). Real identities are completely hidden during the auction process.
            </p>
          </div>
          <div className="concept">
            <h4>Dynamic Bidding Patterns</h4>
            <p>
              Each auction round features different bid amounts from the same anonymous bidders, simulating realistic market behavior.
            </p>
          </div>
          <div className="concept">
            <h4>Wallet Address Privacy</h4>
            <p>
              Wallet addresses are hashed and truncated, making it impossible to trace bids back to specific users or accounts.
            </p>
          </div>
          <div className="concept">
            <h4>Confidential Computation</h4>
            <p>
              Winner determination happens through encrypted computation without revealing any losing bidder information or amounts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// React 18 mount
ReactDOM.createRoot(document.getElementById("root")).render(<PrivateAuctionDemo />);

// Initial icon render (in case the first useEffect hasn't fired yet)
if (window.lucide && typeof window.lucide.createIcons === "function") {
  window.lucide.createIcons();
}