import React, { useState, useRef } from 'react';
import trudatLogo from '../public/trudat-logo.png';
// @ts-ignore
import { Html5QrcodeScanner } from 'html5-qrcode';

// Placeholder components for each step
const Home = ({ onLogin }: { onLogin: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
    <img src={trudatLogo} alt="trudat logo" className="w-32 h-32 mb-6" />
    <h1 className="text-2xl font-bold mb-4">Welcome to Login, Scan & Vote for the trudat platform.</h1>
    <button
      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg shadow hover:bg-blue-700 transition"
      onClick={onLogin}
    >
      Login
    </button>
  </div>
);

const Login = ({ onSuccess, onFail }: { onSuccess: () => void; onFail: (msg: string) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Simulate API call
    // TODO: Replace with real API call
    if (!username || !password) {
      setError('Please enter your username and password.');
      return;
    }
    // Simulate verification check
    const isFullyVerified = username === 'verifieduser'; // Replace with real check
    if (!isFullyVerified) {
      onFail('You need to be fully verified via your phone and email to use trudat lsv, Thank you.');
      return;
    }
    onSuccess();
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
      <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
      <form onSubmit={handleSubmit} className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs">
        <h2 className="text-xl font-bold mb-6 text-center">Login</h2>
        {error && <div className="text-red-500 mb-4 text-center">{error}</div>}
        <input
          type="text"
          placeholder="Username"
          className="w-full mb-4 px-4 py-2 rounded bg-gray-800 text-white focus:outline-none"
          value={username}
          onChange={e => setUsername(e.target.value)}
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full mb-6 px-4 py-2 rounded bg-gray-800 text-white focus:outline-none"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
        >
          Login
        </button>
      </form>
    </div>
  );
};

const VerificationError = ({ message, onBack }: { message: string; onBack: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
    <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
    <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs text-center">
      <div className="text-red-500 mb-4 font-semibold">{message}</div>
      <button
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
        onClick={onBack}
      >
        Back to Login
      </button>
    </div>
  </div>
);

const LocationPrompt = ({ onAllow }: { onAllow: () => void }) => {
  const [error, setError] = useState('');
  const handleEnableLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => onAllow(),
      () => setError('Location permission is required to continue.')
    );
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
      <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
      <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs text-center">
        <h2 className="text-xl font-bold mb-4">Enable Location</h2>
        <p className="mb-6">To continue, please enable location services on your device.</p>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition"
          onClick={handleEnableLocation}
        >
          Enable Location
        </button>
      </div>
    </div>
  );
};

const QRScanner = ({ onScan }: { onScan: (data: string) => void }) => {
  const scannerRef = useRef<HTMLDivElement>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!scanning && scannerRef.current) {
      setScanning(true);
      const html5QrcodeScanner = new Html5QrcodeScanner(
        scannerRef.current.id,
        { fps: 10, qrbox: 250 },
        false
      );
      html5QrcodeScanner.render(
        (decodedText: string) => {
          html5QrcodeScanner.clear();
          setScanning(false);
          onScan(decodedText);
        },
        (err: any) => {
          setError('QR scan failed. Please try again.');
        }
      );
      return () => {
        html5QrcodeScanner.clear().catch(() => {});
      };
    }
  }, [onScan, scanning]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
      <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
      <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs text-center">
        <h2 className="text-xl font-bold mb-4">Scan QR Code</h2>
        <p className="mb-6">Scan the trudat QR code to open the voting page.</p>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <div id="qr-scanner" ref={scannerRef} className="w-full h-64 mx-auto" />
      </div>
    </div>
  );
};

const PollDetails = ({ poll, onVote, lastVotedOption }: { poll: any; onVote: (option: string) => void; lastVotedOption?: string }) => {
  const [selected, setSelected] = useState(lastVotedOption || '');
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
      <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
      <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs text-center">
        <h2 className="text-xl font-bold mb-4">{poll.title}</h2>
        <p className="mb-6">{poll.description}</p>
        <div className="flex flex-col gap-3 mb-6">
          {poll.options.map((opt: any) => (
            <button
              key={opt.id}
              className={`w-full px-4 py-2 rounded-lg border transition ${selected === opt.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-800 text-gray-200 border-gray-700'}`}
              onClick={() => setSelected(opt.id)}
            >
              {opt.text}
            </button>
          ))}
        </div>
        <button
          className={`w-full font-semibold py-2 rounded transition ${selected && selected !== lastVotedOption ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-700 text-gray-400 cursor-not-allowed'}`}
          disabled={!selected || selected === lastVotedOption}
          onClick={() => onVote(selected)}
        >
          Vote
        </button>
      </div>
    </div>
  );
};

const Results = ({ poll, onScanAnother, onLogout }: { poll: any; onScanAnother: () => void; onLogout: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
    <img src={trudatLogo} alt="trudat logo" className="w-24 h-24 mb-6" />
    <div className="bg-gray-900 p-8 rounded-xl shadow-lg w-full max-w-xs text-center">
      <h2 className="text-xl font-bold mb-4">{poll.title}</h2>
      <div className="mb-6">
        {poll.options.map((opt: any) => (
          <div key={opt.id} className="flex justify-between py-2 border-b border-gray-800 last:border-b-0">
            <span>{opt.text}</span>
            <span className="font-bold">{opt.votes}</span>
          </div>
        ))}
      </div>
      <button
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition mb-4"
        onClick={onScanAnother}
      >
        Scan Another Code
      </button>
      <button
        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded transition"
        onClick={onLogout}
      >
        Logout
      </button>
    </div>
  </div>
);

// Main App Logic
function App() {
  const [step, setStep] = useState<'home' | 'login' | 'verify-error' | 'location' | 'scan' | 'poll' | 'results'>('home');
  const [verificationError, setVerificationError] = useState('');
  const [poll, setPoll] = useState<any>(null);
  const [lastVotedOption, setLastVotedOption] = useState<string | undefined>(undefined);

  // Simulate poll data
  const samplePoll = {
    title: 'Best State Management Solution',
    description: 'Which state management library do you prefer?',
    options: [
      { id: 'redux', text: 'Redux', votes: 1533 },
      { id: 'mobx', text: 'MobX', votes: 1514 },
      { id: 'zustand', text: 'Zustand', votes: 1565 },
      { id: 'jotai', text: 'Jotai', votes: 1388 },
    ],
  };

  const handleLogin = () => setStep('login');
  const handleLoginSuccess = () => setStep('location');
  const handleLoginFail = (msg: string) => {
    setVerificationError(msg);
    setStep('verify-error');
  };
  const handleBackToLogin = () => setStep('login');
  const handleLocationAllow = () => setStep('scan');
  const handleScan = async (data: string) => {
    // Try to fetch poll by scanned data (assuming data is poll ID or hash)
    try {
      const response = await fetch(`/polls/${data}`);
      if (!response.ok) {
        setVerificationError('Poll not found or server error.');
        setStep('verify-error');
        return;
      }
      const poll = await response.json();
      setPoll(poll);
      setLastVotedOption(undefined);
      setStep('poll');
    } catch (error) {
      setVerificationError('An error occurred while fetching the poll.');
      setStep('verify-error');
    }
  };
  const handleVote = (option: string) => {
    // TODO: Submit vote with GPS and timestamp
    setLastVotedOption(option);
    // Simulate vote count update
    setPoll((prev: any) => ({
      ...prev,
      options: prev.options.map((opt: any) =>
        opt.id === option ? { ...opt, votes: opt.votes + 1 } : opt
      ),
    }));
    setStep('results');
  };
  const handleScanAnother = () => setStep('scan');
  const handleLogout = () => {
    // TODO: Destroy session completely
    setStep('home');
  };

  if (step === 'home') return <Home onLogin={handleLogin} />;
  if (step === 'login') return <Login onSuccess={handleLoginSuccess} onFail={handleLoginFail} />;
  if (step === 'verify-error') return <VerificationError message={verificationError} onBack={handleBackToLogin} />;
  if (step === 'location') return <LocationPrompt onAllow={handleLocationAllow} />;
  if (step === 'scan') return <QRScanner onScan={handleScan} />;
  if (step === 'poll' && poll) return <PollDetails poll={poll} onVote={handleVote} lastVotedOption={lastVotedOption} />;
  if (step === 'results' && poll) return <Results poll={poll} onScanAnother={handleScanAnother} onLogout={handleLogout} />;
  return null;
}

export default App; 