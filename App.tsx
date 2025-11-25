import React, { useState, useEffect, useRef } from 'react';
import NetworkVisualizer from './components/NetworkVisualizer';
import ServerSelector from './components/ServerSelector';
import AIAssistant from './components/AIAssistant';
import AccessKeyModal from './components/AccessKeyModal';
import { SERVERS } from './constants';
import { ServerNode, UserSubscription, VlessConfig } from './types';
import { fetchUserSubscription, generateAccessKey, toggleSubscription } from './services/marzbanService';

const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'servers' | 'support'>('home');

  // Data State
  const [selectedServer, setSelectedServer] = useState<ServerNode>(SERVERS[0]);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [accessConfig, setAccessConfig] = useState<VlessConfig | null>(null);
  const [sessionTime, setSessionTime] = useState(0);
  const [tgUser, setTgUser] = useState<any>(null);
  
  const timerRef = useRef<any>(null);

  // Initialize Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
        const tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();
        try {
           // @ts-ignore
           tg.setHeaderColor('#0f172a'); 
           // @ts-ignore
           tg.setBackgroundColor('#0f172a');
        } catch (e) {}
        setTgUser(tg.initDataUnsafe?.user);
    }
    
    fetchUserSubscription().then(data => setSubscription(data));
  }, []);

  // Timer Logic
  useEffect(() => {
      if (connectionState === 'connected') {
          timerRef.current = setInterval(() => {
              setSessionTime(prev => prev + 1);
          }, 1000);
      } else {
          clearInterval(timerRef.current);
          setSessionTime(0);
      }
      return () => clearInterval(timerRef.current);
  }, [connectionState]);

  const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleConnectToggle = async () => {
    if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('heavy');
    }

    if (connectionState === 'connected') {
        // Disconnect
        setConnectionState('disconnected');
        setAccessConfig(null);
        return;
    }

    // Connect Process
    if (subscription?.status === 'paused') {
        if (window.Telegram?.WebApp) window.Telegram.WebApp.showAlert("Subscription paused. Please contact support.");
        return;
    }

    setConnectionState('connecting');
    
    try {
      const config = await generateAccessKey(selectedServer.id);
      setAccessConfig(config);
      setConnectionState('connected');
      
      // Auto-copy for convenience
      navigator.clipboard.writeText(config.link);
      
      if (window.Telegram?.WebApp) {
           window.Telegram.WebApp.showPopup({
               title: 'Key Generated',
               message: 'VLESS key copied to clipboard. Open your VPN app to connect.',
               buttons: [{type: 'ok'}]
           });
      }

    } catch (e) {
      console.error(e);
      setConnectionState('disconnected');
    }
  };

  return (
    <div className="min-h-screen bg-nexus-900 text-nexus-text pb-24 overflow-x-hidden font-sans select-none">
      
      {/* Top Bar */}
      <div className="pt-4 px-6 pb-2 flex items-center justify-between">
         <div className="flex flex-col">
            <span className="text-nexus-hint text-xs font-medium tracking-wider">LOCATION</span>
            <div 
                onClick={() => setActiveTab('servers')}
                className="flex items-center space-x-2 cursor-pointer active:opacity-70 transition-opacity"
            >
                <img 
                    src={`https://flagcdn.com/24x18/${selectedServer.countryCode.toLowerCase()}.png`} 
                    alt={selectedServer.country} 
                    className="w-5 rounded shadow-sm"
                />
                <span className="font-bold text-lg">{selectedServer.city}</span>
                <i className="fas fa-chevron-down text-xs text-nexus-accent"></i>
            </div>
         </div>
         <div className="flex flex-col items-end">
             <span className="text-nexus-hint text-xs font-medium tracking-wider">STATUS</span>
             <span className={`font-bold text-sm ${connectionState === 'connected' ? 'text-nexus-success' : 'text-nexus-hint'}`}>
                 {connectionState === 'connected' ? 'SECURED' : 'EXPOSED'}
             </span>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 flex flex-col items-center justify-center min-h-[60vh] animate-fade-in relative">
        
        {/* HOME TAB - BIG BUTTON */}
        {activeTab === 'home' && (
            <>
                {/* Visualizer Background (Subtle) */}
                <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
                    <NetworkVisualizer servers={SERVERS} connectedServerId={selectedServer.id} />
                </div>

                {/* The Big Button */}
                <div className="z-10 relative mt-8 mb-8">
                    <button
                        onClick={handleConnectToggle}
                        disabled={connectionState === 'connecting'}
                        className={`
                            relative w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500
                            ${connectionState === 'disconnected' 
                                ? 'bg-nexus-800 border-4 border-nexus-700 shadow-[0_0_30px_rgba(0,0,0,0.5)]' 
                                : connectionState === 'connecting'
                                ? 'bg-nexus-800 border-4 border-nexus-accent/50 animate-pulse'
                                : 'bg-gradient-to-b from-nexus-accent to-blue-600 border-4 border-cyan-300 shadow-[0_0_50px_rgba(6,182,212,0.4)]'
                            }
                        `}
                    >
                        <i className={`fas fa-power-off text-4xl mb-2 transition-colors duration-300 ${connectionState === 'connected' ? 'text-white' : 'text-nexus-hint'}`}></i>
                        <span className={`text-sm font-bold tracking-widest ${connectionState === 'connected' ? 'text-white' : 'text-nexus-hint'}`}>
                            {connectionState === 'disconnected' ? 'CONNECT' : connectionState === 'connecting' ? '...' : 'STOP'}
                        </span>
                        
                        {/* Ripple Effect Ring */}
                        {connectionState === 'connected' && (
                             <div className="absolute inset-0 rounded-full border border-cyan-400 opacity-50 animate-ping"></div>
                        )}
                    </button>
                </div>

                {/* Session Info */}
                <div className="z-10 text-center h-16">
                    {connectionState === 'connected' ? (
                        <div className="animate-fade-in">
                            <p className="text-nexus-hint text-xs uppercase tracking-wider mb-1">Session Duration</p>
                            <p className="text-3xl font-mono font-bold text-white tracking-widest">{formatTime(sessionTime)}</p>
                        </div>
                    ) : (
                        <p className="text-nexus-hint text-sm max-w-[200px] mx-auto">
                            Tap to generate a secure VLESS connection key
                        </p>
                    )}
                </div>

                {/* Config Quick Access (Only when connected) */}
                {connectionState === 'connected' && accessConfig && (
                    <button 
                        onClick={() => setAccessConfig(accessConfig)}
                        className="mt-6 bg-nexus-800/80 backdrop-blur border border-nexus-700 text-white px-6 py-3 rounded-xl flex items-center space-x-3 shadow-lg active:scale-95 transition-transform z-10"
                    >
                        <i className="fas fa-qrcode text-nexus-accent"></i>
                        <span className="text-sm font-medium">Show QR & Links</span>
                    </button>
                )}
            </>
        )}

        {/* SERVERS TAB */}
        {activeTab === 'servers' && (
            <div className="w-full h-full z-10">
                <ServerSelector 
                    servers={SERVERS} 
                    selectedId={selectedServer.id} 
                    onSelect={(id) => {
                        const s = SERVERS.find(s => s.id === id);
                        if(s) {
                            setSelectedServer(s);
                            if (window.Telegram?.WebApp?.HapticFeedback) {
                                window.Telegram.WebApp.HapticFeedback.selectionChanged();
                            }
                            setActiveTab('home');
                        }
                    }}
                    disabled={connectionState === 'connected'}
                />
            </div>
        )}

        {/* SUPPORT TAB */}
        {activeTab === 'support' && (
            <div className="w-full h-full z-10 flex flex-col">
                 <div className="flex-1 min-h-[60vh] relative">
                     <AIAssistant /> 
                </div>
            </div>
        )}

      </div>

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-nexus-900/95 backdrop-blur-lg border-t border-nexus-800 pb-safe pt-2 px-6 z-40 flex justify-between items-center h-[80px] safe-area-bottom">
        <button 
            onClick={() => {
                setActiveTab('home');
                window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
            }}
            className={`flex flex-col items-center space-y-1 w-16 transition-colors ${activeTab === 'home' ? 'text-nexus-accent' : 'text-gray-600'}`}
        >
            <i className="fas fa-shield-alt text-2xl"></i>
            <span className="text-[10px] font-medium">VPN</span>
        </button>
        
        <button 
            onClick={() => {
                setActiveTab('servers');
                window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
            }}
            className={`flex flex-col items-center space-y-1 w-16 transition-colors ${activeTab === 'servers' ? 'text-nexus-accent' : 'text-gray-600'}`}
        >
            <i className="fas fa-globe-americas text-2xl"></i>
            <span className="text-[10px] font-medium">Locations</span>
        </button>

        <button 
            onClick={() => {
                setActiveTab('support');
                window.Telegram?.WebApp?.HapticFeedback?.selectionChanged();
            }}
            className={`flex flex-col items-center space-y-1 w-16 transition-colors ${activeTab === 'support' ? 'text-nexus-accent' : 'text-gray-600'}`}
        >
            <i className="fas fa-life-ring text-2xl"></i>
            <span className="text-[10px] font-medium">Help</span>
        </button>
      </div>

      {/* Access Key Modal */}
      {accessConfig && (
        <AccessKeyModal 
            config={accessConfig} 
            onClose={() => setAccessConfig(null)} 
            serverCity={selectedServer.city}
        />
      )}
    </div>
  );
};

export default App;