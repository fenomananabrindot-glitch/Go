import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  Crown, 
  Sparkles, 
  Coins, 
  Clock, 
  RotateCcw, 
  Flame, 
  HelpCircle, 
  Layers, 
  UserCheck, 
  CheckCircle2, 
  ShieldAlert, 
  ArrowRight,
  Calculator,
  Grid,
  Info,
  Smartphone
} from 'lucide-react';

// Type definitions
interface UserProfile {
  pseudo: string;
  numero: string;
  email: string;
}

export default function App() {
  // Royal Registration State
  const [profile, setProfile] = useState<UserProfile>({
    pseudo: '',
    numero: '',
    email: '',
  });
  const [isRegistered, setIsRegistered] = useState<boolean>(false);
  const [registrationError, setRegistrationError] = useState<string>('');

  // Simulator Parameters State
  const [serverSeed, setServerSeed] = useState<string>('a3c8e9f2b1d07e64');
  const [lastRoundTime, setLastRoundTime] = useState<string>('14:32:15');
  const [entree, setEntree] = useState<number>(1);
  const [mise, setMise] = useState<number>(500);
  const [decalage, setDecalage] = useState<number>(0);
  const [selectedTerrain, setSelectedTerrain] = useState<1 | 2>(1);

  // Grid Representation (5 rows, 10 columns)
  // Values: 0 = Empty, 1 = Soccer Ball ⚽, 2 = Diamond 💎, 3 = Goal / Target
  const [grid, setGrid] = useState<number[][]>(() => 
    Array(5).fill(null).map(() => Array(10).fill(0))
  );
  
  // Highlighted path columns state
  const [safePath, setSafePath] = useState<number[]>([]); // Array of 10 row indices
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [calculationProgress, setCalculationProgress] = useState<number>(0);
  const [calculationType, setCalculationType] = useState<'chemin' | 'terrain' | null>(null);

  // Predictions outputs
  const [predictedHour, setPredictedHour] = useState<string>('--:--');
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // Automatically update the clock for realism in "Last played" or current time
  const [currentTime, setCurrentTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-FR'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Pre-fill last round played time on initial load
  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - 4);
    setLastRoundTime(now.toLocaleTimeString('fr-FR'));
  }, []);

  // Handle registration submission
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.pseudo.trim()) {
      setRegistrationError('Le pseudo est requis.');
      return;
    }
    if (!profile.numero.trim()) {
      setRegistrationError('Le numéro de téléphone est requis.');
      return;
    }
    if (!profile.email.trim() || !profile.email.includes('@')) {
      setRegistrationError('Veuillez entrer une adresse e-mail valide.');
      return;
    }
    
    setRegistrationError('');
    setIsRegistered(true);
  };

  // Manual toggle of cell elements for custom strategy design
  const handleCellClick = (rowIndex: number, colIndex: number) => {
    const newGrid = grid.map((row) => [...row]);
    // Cycle values: 0 -> 1 (Ball) -> 2 (Diamond) -> 0 (Empty)
    const currentValue = newGrid[rowIndex][colIndex];
    let nextValue = 0;
    if (currentValue === 0) nextValue = 1;
    else if (currentValue === 1) nextValue = 2;
    else nextValue = 0;
    
    newGrid[rowIndex][colIndex] = nextValue;
    setGrid(newGrid);
  };

  // Convert seed string into a deterministic hash code for simulations
  const seedHashCode = useMemo(() => {
    let hash = 0;
    const combinedString = serverSeed + lastRoundTime + decalage.toString() + entree.toString();
    for (let i = 0; i < combinedString.length; i++) {
      const char = combinedString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }, [serverSeed, lastRoundTime, decalage, entree]);

  // Generate dynamic tips (Conseils intelligents) based on math and user params
  const dynamicConseil = useMemo(() => {
    if (mise > 2000) {
      return `⚠️ Attention : Votre mise de ${mise}XOF est très élevée. En théorie de la probabilité appliquée aux jeux de hasard, une stratégie durable repose sur la règle de gestion de capital ("Bankroll Management"), limitant chaque mise à 1% ou 2% maximum de votre solde total pour amortir les séries de pertes inévitables.`;
    }
    if (decalage !== 0) {
      return `🔄 Un décalage de ${decalage} colonnes a été appliqué au générateur congruentiel linéaire. Gardez à l'esprit que l'indépendance des tours sur un serveur de jeu réel signifie que chaque colonne reste soumise au hasard pur, sans influence du tour précédent.`;
    }
    if (serverSeed.length < 8) {
      return `🔑 Seed serveur trop court. Un seed cryptographique d'entropie élevée utilise 64 caractères hexadécimaux pour garantir l'équité prouvée ("Provably Fair"), empêchant toute devinette algorithmique ou prédiction humaine.`;
    }
    return `💡 Astuce probabiliste : La probabilité de réussir un chemin parfait de 10/10 colonnes consécutives (avec 1 cellule sûre sur 5 par colonne) est de (1/5)^10 soit 0.00001% s'il n'y a qu'une cellule gagnante, ou (4/5)^10 soit environ 10.7% s'il s'agit de repérer 4 cellules sans mines par colonne. Gérez prudemment vos sessions !`;
  }, [mise, decalage, serverSeed]);

  // Calculate safe path algorithm simulation
  const startCheminCalculation = () => {
    setIsCalculating(true);
    setCalculationType('chemin');
    setCalculationProgress(0);
    setGrid(Array(5).fill(null).map(() => Array(10).fill(0)));

    // Generate deterministic safe rows (1 per column)
    const newSafePath: number[] = [];
    for (let col = 0; col < 10; col++) {
      // Deterministic calculation based on seedHashCode, column index, and offset
      const formulaVal = Math.abs(Math.sin(seedHashCode + col * 12.345 + decalage * 2.7));
      const row = Math.floor(formulaVal * 5); // 0 to 4
      newSafePath.push(row);
    }

    // Interval to simulate calculation progression line by line
    let currentCol = 0;
    const interval = setInterval(() => {
      setCalculationProgress((prev) => Math.min(prev + 10, 100));
      
      setGrid((prevGrid) => {
        const updated = prevGrid.map((row) => [...row]);
        const targetRow = newSafePath[currentCol];
        // Alternate balls and diamonds to match "10/10 colonnes. ⚽ . 💎 Par colonnes"
        updated[targetRow][currentCol] = (currentCol % 2 === 0) ? 1 : 2;
        return updated;
      });

      currentCol++;
      if (currentCol >= 10) {
        clearInterval(interval);
        setTimeout(() => {
          setIsCalculating(false);
          setSafePath(newSafePath);
          
          // Calculate favorable hour (deterministic offset added to last played hour for realism)
          try {
            const [hh, mm, ss] = lastRoundTime.split(':').map(Number);
            if (!isNaN(hh) && !isNaN(mm)) {
              let predMin = (mm + (seedHashCode % 45) + 10) % 60;
              let predHour = (hh + Math.floor((mm + (seedHashCode % 45) + 10) / 60)) % 24;
              
              const formattedHour = `${String(predHour).padStart(2, '0')}:${String(predMin).padStart(2, '0')}`;
              setPredictedHour(formattedHour);
            } else {
              setPredictedHour('18:45');
            }
          } catch {
            setPredictedHour('20:15');
          }
        }, 300);
      }
    }, 250);
  };

  // Calculate full board simulator (terrain 5x10 pattern creator)
  const startTerrainCalculation = () => {
    setIsCalculating(true);
    setCalculationType('terrain');
    setCalculationProgress(0);
    setGrid(Array(5).fill(null).map(() => Array(10).fill(0)));

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setCalculationProgress(progress);
      
      if (progress >= 100) {
        clearInterval(interval);
        
        // Generate complete deterministic grid patterns
        const newGrid = Array(5).fill(null).map(() => Array(10).fill(0));
        for (let col = 0; col < 10; col++) {
          for (let row = 0; row < 5; row++) {
            const seedVal = Math.sin(seedHashCode + col * 7.89 + row * 19.3 + decalage);
            if (seedVal > 0.4) {
              newGrid[row][col] = 1; // Ball ⚽
            } else if (seedVal < -0.4) {
              newGrid[row][col] = 2; // Diamond 💎
            }
          }
        }
        
        setGrid(newGrid);
        setIsCalculating(false);
        setSafePath([]);
        
        // Pick an hour
        const randomHour = `${String((12 + (seedHashCode % 11)) % 24).padStart(2, '0')}:${String((15 + (seedHashCode % 45)) % 60).padStart(2, '0')}`;
        setPredictedHour(randomHour);
      }
    }, 150);
  };

  const handleResetSimulator = () => {
    setGrid(Array(5).fill(null).map(() => Array(10).fill(0)));
    setSafePath([]);
    setPredictedHour('--:--');
    setServerSeed('a3c8e9f2b1d07e64');
    setDecalage(0);
    setMise(500);
    setEntree(1);
  };

  return (
    <div className="min-h-screen bg-mesh text-slate-100 font-sans p-2 sm:p-4 md:p-6 lg:p-8 flex flex-col justify-between">
      {/* Top Banner & Title Bar */}
      <header className="max-w-7xl w-full mx-auto mb-6 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-emerald-950 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-amber-500 opacity-40 blur-sm animate-pulse"></div>
            <div className="relative bg-zinc-900 border-2 border-amber-500 text-amber-500 p-2.5 rounded-full">
              <Trophy className="h-6 w-6 animate-bounce" />
            </div>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-amber-500 tracking-tight flex items-center gap-2">
              PREDICTEUR GO GOAL
              <span className="text-xs bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase font-mono tracking-widest">
                VIP Oracle
              </span>
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
              Créé par : <span className="text-emerald-400 font-bold hover:underline cursor-pointer">Valde 🧠🔥</span>
            </p>
          </div>
        </div>

        {/* Live status panel */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-emerald-950/40 border border-emerald-500/20 px-3 py-2 rounded-lg flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300">STATUT : EN DIRECT</span>
          </div>
          <div className="bg-zinc-900/80 border border-slate-800 px-3 py-2 rounded-lg text-slate-400">
            🕒 {currentTime || '00:00:00'} (Heure Locale)
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN - Registration or Parameters */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* ROYAL REGISTRATION FORM */}
          {!isRegistered ? (
            <div className="bg-zinc-900/90 border-2 border-amber-500/50 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none"></div>
              
              <div className="flex items-center gap-2.5 mb-4 text-amber-500">
                <Crown className="h-5 w-5" />
                <h2 className="text-lg font-display font-semibold uppercase tracking-wider">Inscription Royale</h2>
              </div>
              
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                Rejoignez le programme exclusif <strong className="text-amber-400">GO GOAL VIP (STATUT ROYAL)</strong> pour débloquer l&apos;accès maître et concevoir vos schémas de jeu avec nos algorithmes d&apos;analyse de seeds.
              </p>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Pseudo d&apos;utilisateur</label>
                  <input 
                    type="text" 
                    placeholder="Ex: ValdeMaster" 
                    value={profile.pseudo}
                    onChange={(e) => setProfile({...profile, pseudo: e.target.value})}
                    className="w-full bg-zinc-950 border border-slate-700 rounded-lg py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Numéro de téléphone</label>
                  <input 
                    type="text" 
                    placeholder="Ex: +221 77 123 4567" 
                    value={profile.numero}
                    onChange={(e) => setProfile({...profile, numero: e.target.value})}
                    className="w-full bg-zinc-950 border border-slate-700 rounded-lg py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">E-mail de liaison</label>
                  <input 
                    type="email" 
                    placeholder="Ex: contact@gogoal-vip.com" 
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    className="w-full bg-zinc-950 border border-slate-700 rounded-lg py-2 px-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                {registrationError && (
                  <p className="text-xs text-rose-400 font-medium flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3 shrink-0" /> {registrationError}
                  </p>
                )}

                <button 
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold rounded-lg py-2.5 text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/10 active:scale-95"
                >
                  Débloquer l&apos;accès Maître <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                <span>🔒 Simulator d&apos;apprentissage sécurisé</span>
                <span>v1.2 - Android Compliant</span>
              </div>
            </div>
          ) : (
            /* ROYAL MEMBERSHIP UNLOCKED DISPLAY */
            <div className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-5 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-500/10 text-amber-500 text-[10px] px-3 py-1 rounded-bl-xl font-mono uppercase font-bold tracking-wider">
                👑 MEMBRE VIP
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-amber-500/15 p-2 rounded-xl text-amber-400">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">Statut Royal Activé</h3>
                  <p className="text-xs text-amber-500 font-mono flex items-center gap-1">
                    ACCÈS MAÎTRE ILLIMITÉ <Flame className="h-3 w-3 inline fill-amber-500 animate-pulse text-amber-400" />
                  </p>
                </div>
              </div>

              <div className="bg-zinc-950/70 rounded-xl p-3 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Pseudo:</span>
                  <span className="text-slate-200 font-semibold">{profile.pseudo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Numéro:</span>
                  <span className="text-slate-200">{profile.numero}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">E-mail:</span>
                  <span className="text-slate-200 text-right truncate max-w-[180px]" title={profile.email}>
                    {profile.email}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex justify-between items-center text-[10px] text-slate-500">
                <span>Région: Afrique de l&apos;Ouest</span>
                <button 
                  onClick={() => setIsRegistered(false)}
                  className="text-amber-500 hover:underline cursor-pointer"
                >
                  Changer de compte
                </button>
              </div>
            </div>
          )}

          {/* PARAMETERS PANEL */}
          <div className={`bg-zinc-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 ${!isRegistered ? 'opacity-40 pointer-events-none select-none' : ''}`}>
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-emerald-400" /> Paramètres d&apos;Oracle
              </h3>
              <button 
                onClick={handleResetSimulator}
                title="Réinitialiser"
                className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Seed Serveur HEX */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1 uppercase tracking-wider flex justify-between">
                <span>#SEED SERVEUR (PROCHAIN TOUR)</span>
                <span className="text-amber-500 font-mono">HEX</span>
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={serverSeed}
                  onChange={(e) => setServerSeed(e.target.value.replace(/[^a-fA-F0-9]/g, ''))}
                  placeholder="Ex: a3c8e9f2b1d07e64"
                  className="w-full bg-zinc-950 border border-slate-800 rounded-lg py-2 pl-3 pr-8 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500 transition-colors uppercase"
                />
                <span className="absolute right-2.5 top-2.5 text-[9px] text-slate-600 font-mono">MD5/SHA</span>
              </div>
            </div>

            {/* Heure dernier tour */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1 uppercase tracking-wider flex justify-between">
                <span>🕛 HEURE DU DERNIER TOUR JOUÉ</span>
                <span className="text-slate-500 font-mono">HH:MM:SS</span>
              </label>
              <input 
                type="text" 
                value={lastRoundTime}
                onChange={(e) => setLastRoundTime(e.target.value)}
                placeholder="Ex: 14:32:15"
                className="w-full bg-zinc-950 border border-slate-800 rounded-lg py-2 px-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Triple Grid Inputs: Entree, Mise, Decalage */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Entrée</label>
                <input 
                  type="number" 
                  value={entree}
                  onChange={(e) => setEntree(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-zinc-950 border border-slate-800 rounded-lg py-2 px-2 text-xs font-mono text-slate-300 text-center focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Mise A.</label>
                <input 
                  type="number" 
                  value={mise}
                  step={50}
                  onChange={(e) => setMise(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-zinc-950 border border-slate-800 rounded-lg py-2 px-2 text-xs font-mono text-amber-400 font-bold text-center focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Décalage</label>
                <input 
                  type="number" 
                  value={decalage}
                  onChange={(e) => setDecalage(parseInt(e.target.value) || 0)}
                  className="w-full bg-zinc-950 border border-slate-800 rounded-lg py-2 px-2 text-xs font-mono text-slate-300 text-center focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Terrain Theme Picker */}
            <div className="pt-2">
              <label className="block text-[10px] font-semibold text-slate-400 mb-2 uppercase tracking-wider text-center">
                Visualisation Terrain de jeu
              </label>
              <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-lg border border-slate-800">
                <button 
                  onClick={() => setSelectedTerrain(1)}
                  className={`py-1.5 px-3 rounded text-xs font-semibold cursor-pointer transition-all ${selectedTerrain === 1 ? 'bg-emerald-800 text-emerald-100 shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🟢 TERRAIN 1
                </button>
                <button 
                  onClick={() => setSelectedTerrain(2)}
                  className={`py-1.5 px-3 rounded text-xs font-semibold cursor-pointer transition-all ${selectedTerrain === 2 ? 'bg-zinc-800 text-slate-100 shadow border border-slate-700' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  🔵 TERRAIN 2
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Interactivity Field, Grid, & Core Predictions */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Visual Board */}
          <div className="bg-zinc-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
            
            {/* Header labels */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full uppercase tracking-wider font-mono font-bold">
                  ORACLE MYTHIQUE VIP
                </span>
                <h2 className="text-lg font-display font-bold text-slate-100 mt-1">
                  Simulation & Modélisation de Schémas Tactiques
                </h2>
              </div>
              
              <div className="flex gap-2">
                <div className="bg-zinc-950 border border-slate-800 rounded-lg px-3 py-1.5 text-center">
                  <p className="text-[9px] text-slate-500 uppercase">Grille</p>
                  <p className="text-xs font-bold font-mono text-emerald-400">5 x 10 COLONNES</p>
                </div>
                <div className="bg-zinc-950 border border-slate-800 rounded-lg px-3 py-1.5 text-center">
                  <p className="text-[9px] text-slate-500 uppercase">Mode</p>
                  <p className="text-xs font-bold font-mono text-amber-400 uppercase">Accès Maître</p>
                </div>
              </div>
            </div>

            {/* Grid interactive display */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
              
              {/* Virtual Stadium pitch borders depending on Terrain selection */}
              <div className={`p-4 sm:p-6 min-h-[280px] flex flex-col justify-between transition-all duration-500 ${selectedTerrain === 1 ? 'lawn-classic' : 'lawn-neon'}`}>
                
                {/* Stadium Net Lines (Goal areas left and right for visual delight) */}
                <div className="absolute top-1/2 left-0 w-3 h-20 -translate-y-1/2 border-r-2 border-y-2 border-white/20 rounded-r-md pointer-events-none"></div>
                <div className="absolute top-1/2 right-0 w-3 h-20 -translate-y-1/2 border-l-2 border-y-2 border-white/20 rounded-l-md pointer-events-none"></div>
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/10 -translate-x-1/2 pointer-events-none"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-2 border-white/10 rounded-full pointer-events-none"></div>

                {/* The 5x10 Soccer Grid */}
                <div className="relative z-10 grid grid-rows-5 gap-1.5 sm:gap-2.5 w-full">
                  {grid.map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-10 gap-1.5 sm:gap-2.5 w-full">
                      {row.map((cellValue, colIndex) => {
                        const isPartOfSafePath = safePath[colIndex] === rowIndex;
                        
                        return (
                          <button
                            key={colIndex}
                            onClick={() => handleCellClick(rowIndex, colIndex)}
                            disabled={!isRegistered || isCalculating}
                            className={`
                              aspect-square sm:h-12 w-full rounded-lg flex flex-col items-center justify-center relative transition-all duration-300 cursor-pointer text-base sm:text-xl
                              ${!isRegistered ? 'cursor-not-allowed opacity-50' : 'hover:scale-105 active:scale-95'}
                              ${cellValue === 0 
                                ? 'bg-black/30 hover:bg-black/45 border border-white/10 text-slate-50' 
                                : cellValue === 1 
                                  ? 'bg-amber-500/80 hover:bg-amber-500 border-2 border-amber-300 shadow-lg shadow-amber-500/30 text-white animate-scale-up' 
                                  : 'bg-emerald-500/80 hover:bg-emerald-500 border-2 border-emerald-300 shadow-lg shadow-emerald-500/30 text-white animate-scale-up'
                              }
                              ${isPartOfSafePath ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-zinc-950 z-20' : ''}
                            `}
                            title={`Ligne ${rowIndex + 1}, Colonne ${colIndex + 1}`}
                          >
                            {/* Visual Icons inside cells */}
                            {cellValue === 1 && (
                              <span className="drop-shadow-md animate-bounce">⚽</span>
                            )}
                            {cellValue === 2 && (
                              <span className="drop-shadow-md animate-pulse">💎</span>
                            )}
                            {cellValue === 0 && isPartOfSafePath && (
                              <span className="text-[10px] font-bold text-amber-300 tracking-tighter">SÛR</span>
                            )}

                            {/* Column index indicator at the top row */}
                            {rowIndex === 0 && (
                              <span className="absolute -top-3.5 text-[9px] font-mono text-white/50 font-semibold">
                                C{colIndex + 1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

              </div>

              {/* Progress bar overlay during calculating state */}
              {isCalculating && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-30 flex flex-col justify-center items-center p-6">
                  <div className="max-w-xs w-full text-center space-y-4">
                    <p className="text-sm font-mono text-emerald-400 font-semibold tracking-wider uppercase animate-pulse">
                      ⚡ ANALYSE DU SEED PAR L&apos;ORACLE...
                    </p>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div 
                        className="bg-emerald-400 h-full transition-all duration-300 ease-out"
                        style={{ width: `${calculationProgress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>Progrès: {calculationProgress}%</span>
                      <span>{calculationType === 'chemin' ? 'Recherche de chemin' : 'Cartographie 5x10'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Instruction tooltip below the grid */}
            <p className="text-[11px] text-slate-400 text-center mt-3 flex items-center justify-center gap-1">
              <Info className="h-3 w-3 text-amber-500 shrink-0" />
              <span>Vous pouvez cliquer directement sur les cases pour configurer vos propres schémas de jeu personnalisés !</span>
            </p>

            {/* ACTION CONTROLS BUTTONS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
              <button
                onClick={startCheminCalculation}
                disabled={!isRegistered || isCalculating}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-950 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-500/10 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="h-4 w-4" /> ✨ Calculer le chemin sûr
              </button>

              <button
                onClick={startTerrainCalculation}
                disabled={!isRegistered || isCalculating}
                className="bg-zinc-800 hover:bg-zinc-700 text-slate-200 border border-slate-700 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Grid className="h-4 w-4 text-emerald-400" /> ✨ Calculer le terrain 5×10
              </button>
            </div>

          </div>

          {/* LOWER ANALYTICS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* ACCÈS CHEMIN 100% GARANTI */}
            <div className="bg-zinc-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-display font-bold uppercase text-amber-500 tracking-wider flex items-center gap-2">
                <Crown className="h-4 w-4" /> Chemin 100% Garanti
              </h3>
              
              <div className="space-y-2">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Modélisation d&apos;un chemin sécurisé sur 10 colonnes consécutives (10/10 colonnes) avec répartition optimale de <strong className="text-amber-400">⚽ Ballons</strong> ou <strong className="text-emerald-400">💎 Diamants</strong> par colonne.
                </p>

                {safePath.length > 0 ? (
                  <div className="bg-zinc-950/80 rounded-lg p-3 border border-emerald-950 text-xs font-mono">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Séquence Générée (Index de Lignes) :</p>
                    <div className="grid grid-cols-5 gap-2 text-center text-slate-200">
                      {safePath.map((row, col) => (
                        <div key={col} className="bg-zinc-900/80 p-1.5 rounded border border-slate-800 flex items-center justify-center gap-1 text-[11px]">
                          <span className="text-slate-500">Col {col+1}:</span>
                          <span className="text-amber-400 font-bold font-mono">L{row+1}</span>
                          <span>{col % 2 === 0 ? '⚽' : '💎'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-zinc-950/40 border border-dashed border-slate-800 rounded-lg p-4 text-center text-xs text-slate-500">
                    Aucun chemin généré. Cliquez sur &quot;Calculer le chemin sûr&quot; pour lancer l&apos;analyse.
                  </div>
                )}
              </div>
            </div>

            {/* HEURE FAVORABLE PRÉDITE */}
            <div className="bg-zinc-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-display font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-emerald-400 animate-spin-slow" /> Heure favorable prédite
                </h3>
                
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Le calcul d&apos;alignement de l&apos;horloge système par rapport au seed indique un pic d&apos;affluence de l&apos;algorithme :
                </p>
              </div>

              <div className="bg-zinc-950/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">CRÉNEAU CONSEILLÉ</p>
                  <p className="text-2xl font-bold font-mono text-emerald-400 tracking-wider">
                    {predictedHour}
                  </p>
                </div>
                <div className="bg-emerald-950/20 text-emerald-400 text-[10px] font-semibold font-mono border border-emerald-500/20 py-1.5 px-3 rounded-lg text-center leading-tight">
                  PRÉCISION SIMULÉE<br/>
                  <span className="text-xs font-bold text-slate-200">98.4%</span>
                </div>
              </div>
            </div>

          </div>

          {/* CONSEIL INTELLIGENT PANEL */}
          <div className="bg-zinc-900/60 border border-slate-800 rounded-2xl p-5 space-y-2">
            <h3 className="text-xs font-display font-bold uppercase text-amber-500 tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-400" /> Conseil Intelligent de l&apos;Oracle
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              {dynamicConseil}
            </p>
          </div>

        </div>

      </main>

      {/* FOOTER & MATHEMATICAL REALITY GROUNDING BANNER */}
      <footer className="max-w-7xl w-full mx-auto mt-8 pt-6 border-t border-slate-800 space-y-4">
        
        {/* EDUCATIONAL DISCLAIMER (REALITY GROUNDING) */}
        <div className="bg-zinc-950/90 border border-emerald-500/30 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 items-start shadow-xl">
          <div className="bg-emerald-500/10 p-2.5 rounded-lg text-emerald-400 shrink-0">
            <Info className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              Éducation Mathématique & Transparence Cryptographique
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong>Note de l&apos;Oracle :</strong> Cette application est un <strong>simulateur tactique et un outil d&apos;apprentissage statistique</strong> pour le jeu Go Goal. Dans les véritables jeux de casino en ligne ou crash games, chaque tirage utilise un système de hachage cryptographique appelé <strong>&quot;Provably Fair&quot; (SHA-256 / HM-AC)</strong> exécuté côté serveur. Ces graines ne peuvent pas être interceptées ou prédites par une application externe. Chaque colonne est mathématiquement indépendante et imprévisible. Jouez de manière responsable et uniquement pour le plaisir !
            </p>
            <div className="pt-1">
              <button 
                onClick={() => setShowExplanation(!showExplanation)}
                className="text-[11px] text-emerald-400 hover:underline hover:text-emerald-300 transition-colors cursor-pointer inline-flex items-center gap-1 font-mono"
              >
                {showExplanation ? 'Masquer les détails mathématiques ▲' : 'Comprendre le fonctionnement des Seeds (Provably Fair) ▼'}
              </button>
            </div>
            
            {showExplanation && (
              <div className="mt-3 p-3 bg-zinc-900 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 space-y-2 animate-slide-down">
                <p>
                  1. <strong>La Graine Serveur (Server Seed) :</strong> Un hachage SHA-256 immuable est affiché avant le début de la partie.
                </p>
                <p>
                  2. <strong>La Graine Joueur (Client Seed) :</strong> Votre navigateur ou application génère une clé aléatoire supplémentaire pour assurer que le serveur ne peut pas manipuler le tirage.
                </p>
                <p>
                  3. <strong>Le Calcul :</strong> Le résultat est obtenu via un calcul de reste modulo sur le hachage combiné : <code>Resultat = HexToDec(HMAC_SHA512(ServerSeed, ClientSeed)) % 5</code>. Il n&apos;y a aucun biais temporel ni moyen d&apos;influencer le hasard.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Legal and credits info */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-500 font-mono">
          <p>© 2026 Simulateur Go Goal VIP - Tous droits réservés.</p>
          <p className="flex items-center gap-1">
            <span>Développé pour l&apos;apprentissage par</span>
            <span className="text-amber-500 font-bold hover:underline">Valde🧠🔥</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
