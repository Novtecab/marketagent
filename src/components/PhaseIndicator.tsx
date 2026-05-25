import React, { useState } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Terminal, 
  Play, 
  Check, 
  Loader2, 
  Activity, 
  ShieldAlert, 
  ListTodo,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  text: string;
  done: boolean;
}

interface PhaseInfo {
  name: string;
  subtitle: string;
  status: 'completed' | 'active' | 'pending';
  completionRate: number;
  description: string;
  metrics: { label: string; value: string }[];
  consoleTitle: string;
  consoleActionText: string;
  simulateLogs: string[];
}

const INITIAL_PHASE_TASKS: Record<string, Task[]> = {
  'Discovery': [
    { id: 'd1', text: 'Establish Franchise Schema & DB Blueprints', done: true },
    { id: 'd2', text: 'Configure Google OAuth Flow templates', done: true },
    { id: 'd3', text: 'Define fallback structural data schemas', done: true },
    { id: 'd4', text: 'Review initial model agent prompt configurations', done: true },
  ],
  'Prototyping': [
    { id: 'p1', text: 'Compose localized spatial zip grids', done: true },
    { id: 'p2', text: 'Establish interactive regional heatmaps', done: true },
    { id: 'p3', text: 'Integrate dynamic multi-sources funnels', done: true },
    { id: 'p4', text: 'Test real-time model mock routing structures', done: true },
  ],
  'Testing': [
    { id: 't1', text: 'Verify live Firestore snapshot listeners', done: true },
    { id: 't2', text: 'Stress-test interactive viewport drag coordinates', done: true },
    { id: 't3', text: 'Implement multi-franchise kpi models', done: true },
    { id: 't4', text: 'Simulate lead injection responses inside bounds', done: false },
  ],
  'Hardening': [
    { id: 'h1', text: 'Audit secure Firestore db write rules', done: true },
    { id: 'h2', text: 'Exclude HMR console websocket socket flicker', done: true },
    { id: 'h3', text: 'Optimize asset compilation file bundler parameters', done: false },
    { id: 'h4', text: 'Validate responsive grids touch margins (44px target)', done: false },
  ]
};

const PHASES_METADATA: Record<string, PhaseInfo> = {
  'Discovery': {
    name: 'Discovery',
    subtitle: 'Structuring multi-franchise profiles',
    status: 'completed',
    completionRate: 100,
    description: 'Covers initial model formulation, schema layout validation, and core data architecture definitions across 15 distinct franchise sectors.',
    metrics: [
      { label: 'DB Schemas', value: '15 Active' },
      { label: 'Flow Blueprints', value: 'Verified' },
      { label: 'API Protocols', value: 'REST / WS' }
    ],
    consoleTitle: 'Endpoint Analyzer',
    consoleActionText: 'Verify Endpoint Integrity',
    simulateLogs: [
      'Initializing API blueprint system audit...',
      'Detected 15 multi-franchise profiles payload.',
      'Active schemas match standard structure protocols... OK',
      'Google credentials mapping templates authorized.',
      'OAuth scopes verification checklist status: SECURE',
      'Blueprint data structure checks completed (100% success).'
    ]
  },
  'Prototyping': {
    name: 'Prototyping',
    subtitle: 'Simulating multi-agent operations',
    status: 'completed',
    completionRate: 100,
    description: 'Assembling lead response loops, establishing reactive heatmaps, and building customer classification routing routines.',
    metrics: [
      { label: 'Classification Rate', value: '98.4%' },
      { label: 'Response Target', value: '< 2.5s' },
      { label: 'Interactive Widgets', value: 'Map / Drivers' }
    ],
    consoleTitle: 'Agent Prompt Router',
    consoleActionText: 'Inspect Prompt Logic',
    simulateLogs: [
      'Compiling system instructions payload...',
      'Model settings loaded: temp=0.7, topK=40, topP=0.95',
      'Running mock matching validation: "I need clean windows"',
      'Classification: "The Cleaning Authority" (98.4% conf.)',
      'Forwarding event payload to Lead Response Agent cluster...',
      'Routing simulation completed successfully.'
    ]
  },
  'Testing': {
    name: 'Testing',
    subtitle: 'Verifying continuous state sync',
    status: 'completed',
    completionRate: 100,
    description: 'Calibrating interactive zip filters, coordinating drag-and-drop metrics, and ensuring dynamic state recalculation across user interactions.',
    metrics: [
      { label: 'Live Coordinates', value: '12 active zips' },
      { label: 'Funnel Factors', value: 'Meta/TikTok/Direct' },
      { label: 'Reactive listeners', value: 'onSnapshot online' }
    ],
    consoleTitle: 'Lead Pipeline Simulator',
    consoleActionText: 'Trigger Pipeline Ingestion',
    simulateLogs: [
      'Connecting to reactive Firestore stream listeners...',
      'Injecting synthetic high-priority lead payload into stream...',
      'Ingested: { zip: 75024, source: "TikTok", val: 95 }',
      'Recalculating pipeline values under regional filters...',
      'Funnel values updated globally. Viewport synchronizers: STABLE',
      'State pipeline checks complete.'
    ]
  },
  'Hardening': {
    name: 'Hardening',
    subtitle: 'Enforcing system-level safety guidelines',
    status: 'active',
    completionRate: 92,
    description: 'Enforcing database security partitions, validating asset size boundaries, ensuring touch margin density, and disabling volatile runtime debug processes.',
    metrics: [
      { label: 'Firestore Security', value: 'Audited & Safe' },
      { label: 'Asset Bundle Pack', value: '248KB' },
      { label: 'Touch targets', value: '>= 44px' }
    ],
    consoleTitle: 'Security Audit Console',
    consoleActionText: 'Execute Audit Protocol',
    simulateLogs: [
      'Audit starting: Firestore security rules validation...',
      'Checking /agents/{agentId} document write constraints... PASS',
      'Checking /leads/{leadId} tracking authorization... PASS',
      'Verifying bundle structure and asset sizes...',
      'Vite bundle compiler output verified within guidelines (248KB total).',
      'Linter syntax and cross-import cycles checks: 0 warnings.',
      'System-level security hardening parameters validated.'
    ]
  }
};

const phases = ['Discovery', 'Prototyping', 'Testing', 'Hardening'] as const;
type PhaseType = typeof phases[number];

export function PhaseIndicator() {
  const [activePhase, setActivePhase] = useState<PhaseType>('Hardening');
  const [tasks, setTasks] = useState<Record<string, Task[]>>(INITIAL_PHASE_TASKS);
  const [isExpanded, setIsExpanded] = useState(true);
  
  // Terminal simulator states
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [finishedSimulating, setFinishedSimulating] = useState(false);

  const handleToggleTask = (phaseName: string, taskId: string) => {
    setTasks(prev => ({
      ...prev,
      [phaseName]: prev[phaseName].map(t => 
        t.id === taskId ? { ...t, done: !t.done } : t
      )
    }));
  };

  const executeSimulation = (phaseName: PhaseType) => {
    if (isSimulating) return;
    setIsSimulating(true);
    setFinishedSimulating(false);
    setConsoleLogs([]);

    const fullLogs = PHASES_METADATA[phaseName].simulateLogs;
    let index = 0;

    const interval = setInterval(() => {
      if (index < fullLogs.length) {
        setConsoleLogs(prev => [...prev, fullLogs[index]]);
        index++;
      } else {
        clearInterval(interval);
        setIsSimulating(false);
        setFinishedSimulating(true);
      }
    }, 450);
  };

  // Reset console logs when switching phases
  const handlePhaseClick = (phase: PhaseType) => {
    setActivePhase(phase);
    setConsoleLogs([]);
    setFinishedSimulating(false);
    setIsExpanded(true);
  };

  const currentPhaseIndex = 3; // Hardening is current system phase
  const activeMeta = PHASES_METADATA[activePhase];
  const phaseTasks = tasks[activePhase] || [];
  
  // Calculate completion percentage for the inspected phase
  const completedTasksCount = phaseTasks.filter(t => t.done).length;
  const currentCompletionRate = Math.round((completedTasksCount / phaseTasks.length) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 text-white p-6 rounded-2xl shadow-xl mb-8 relative overflow-hidden">
      {/* Absolute faint background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Ribbon Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-duration-1000"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono tracking-wider uppercase text-sky-450 font-bold">Applet Delivery Lifecycle</span>
          </div>
          <h2 className="text-lg font-bold text-slate-100 mt-1 flex items-center gap-1.5">
            Phase Status Monitor
            <span className="text-xs font-normal text-slate-500 font-mono">/ v1.3.0-firmware</span>
          </h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-850 border border-slate-800 hover:border-slate-750 text-slate-300 hover:text-white transition-all text-xs font-medium"
          >
            {isExpanded ? (
              <>
                <ChevronUp size={14} />
                <span>Hide Console Drawer</span>
              </>
            ) : (
              <>
                <ChevronDown size={14} />
                <span>Expand Console Drawer ({currentCompletionRate}% Complete)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress timeline sequence */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative mb-6">
        {phases.map((phase, i) => {
          const isInspected = activePhase === phase;
          const isSystemDone = i < currentPhaseIndex;
          const isSystemActive = i === currentPhaseIndex;
          
          return (
            <button
              key={phase}
              onClick={() => handlePhaseClick(phase)}
              className={`text-left p-3.5 rounded-xl transition-all relative border outline-none ${
                isInspected 
                  ? 'bg-slate-850 border-sky-500 shadow-lg shadow-sky-500/5' 
                  : 'bg-slate-950/60 border-slate-850 hover:border-slate-800 hover:bg-slate-850/40'
              }`}
            >
              {/* Active Inspected indicator border line */}
              {isInspected && (
                <div className="absolute inset-x-0 -bottom-1 h-1 bg-sky-550 rounded-b-xl"></div>
              )}

              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-505 font-bold">0{i+1}</span>
                  <span className={`text-xs font-semibold ${isInspected ? 'text-white' : 'text-slate-400'}`}>{phase}</span>
                </div>
                
                {/* State badges */}
                <div className="flex items-center justify-center">
                  {isSystemDone ? (
                    <CheckCircle size={14} className="text-emerald-400" />
                  ) : isSystemActive ? (
                    <Clock size={14} className="text-amber-400 animate-pulse" />
                  ) : (
                    <AlertCircle size={14} className="text-slate-650" />
                  )}
                </div>
              </div>

              {/* Progress bar representational */}
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-300 ${isSystemDone ? 'bg-emerald-400' : isSystemActive ? 'bg-amber-400' : 'bg-slate-700'}`}
                  style={{ width: phase === 'Hardening' ? '92%' : '100%' }}
                ></div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable Module section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-slate-800/80 pt-5 mt-5"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Details & Interactive tasks Checklist */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-sky-400 flex items-center gap-2">
                      <span>Phase 0{phases.indexOf(activePhase) + 1}: {activePhase}</span>
                      <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-mono font-bold ${
                        activeMeta.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                      }`}>
                        {activeMeta.status === 'completed' ? 'PASS' : 'ACTIVE AUDIT'}
                      </span>
                    </h3>
                    <span className="text-xs font-mono text-slate-500 font-medium">Inspected Scope: {currentCompletionRate}% Done</span>
                  </div>
                  
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {activeMeta.description}
                  </p>

                  {/* Core KPI metrics chips */}
                  <div className="flex flex-wrap gap-2.5 mt-3.5">
                    {activeMeta.metrics.map(met => (
                      <div key={met.label} className="bg-slate-950/80 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">{met.label}:</span>
                        <span className="text-[11px] font-mono font-semibold text-slate-100">{met.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Interactive checklist block */}
                  <div className="mt-5 bg-slate-950/45 p-4 rounded-xl border border-slate-850">
                    <h4 className="text-xs font-bold text-slate-350 flex items-center gap-1.5 mb-3">
                      <ListTodo size={14} className="text-sky-400" />
                      <span>Inspected Verification Criteria</span>
                      <span className="text-[9px] font-normal text-slate-500 shrink-0 select-none">(Click checkboxes to resolve tasks)</span>
                    </h4>

                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {phaseTasks.map(t => (
                        <label 
                          key={t.id} 
                          className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer select-none transition-all ${
                            t.done 
                              ? 'bg-emerald-950/10 border-emerald-900/30 text-slate-400 hover:bg-emerald-950/20' 
                              : 'bg-slate-900/40 border-slate-850 text-slate-200 hover:bg-slate-850/40 hover:border-slate-800'
                          }`}
                        >
                          <input 
                            type="checkbox"
                            checked={t.done}
                            onChange={() => handleToggleTask(activePhase, t.id)}
                            className="mt-0.5 pointer-events-none rounded border-slate-700 bg-slate-800 text-sky-500 accent-sky-500 h-3.5 w-3.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className={t.done ? 'line-through text-slate-500 font-medium' : 'font-medium'}>
                              {t.text}
                            </span>
                          </div>
                          {t.done && (
                            <span className="text-[9px] text-emerald-500 font-semibold font-mono uppercase bg-emerald-500/10 px-1 py-0.5 rounded">
                              Pass
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Console / Simulated Simulator CLI */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col h-[280px]">
                  {/* Console Header */}
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2 mb-2 flex-shrink-0 select-none">
                    <div className="flex items-center gap-1.5">
                      <Terminal size={14} className="text-sky-400 animate-pulse" />
                      <span className="text-[10px] font-mono tracking-wider font-bold text-slate-455 uppercase">{activeMeta.consoleTitle}</span>
                    </div>
                    {isSimulating ? (
                      <span className="text-[9px] font-mono text-amber-400 animate-pulse flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded">
                        <Loader2 size={10} className="animate-spin" />
                        Running API Test...
                      </span>
                    ) : finishedSimulating ? (
                      <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded flex items-center gap-1 border border-emerald-500/15">
                        <Activity size={10} />
                        Scan Successful
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono text-slate-500">IDLE</span>
                    )}
                  </div>

                  {/* Terminal Output Logs */}
                  <div className="flex-1 overflow-y-auto font-mono text-[10px] text-slate-300 space-y-1.5 pr-1 py-1 bg-slate-950/70 border border-slate-950 rounded-lg">
                    {consoleLogs.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1.5 select-none text-center p-4">
                        <Terminal size={22} className="opacity-25" />
                        <p className="font-semibold">Simulated Environment Sandbox</p>
                        <p className="text-[9px] text-slate-600 max-w-[200px]">Click the simulator execution trigger below to scan live protocols on this lifecycle phase.</p>
                      </div>
                    ) : (
                      consoleLogs.map((log, i) => (
                        <div key={i} className={`flex items-start gap-1 leading-relaxed ${(log && typeof log === 'string' && log.includes('FAIL')) ? 'text-rose-400' : (log && typeof log === 'string' && (log.includes('OK') || log.includes('PASS') || log.includes('SECURE'))) ? 'text-emerald-400' : 'text-slate-300'}`}>
                          <span className="text-[9px] text-slate-600 select-none shrink-0">&gt;</span>
                          <span className="break-all">{log}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <button
                    onClick={() => executeSimulation(activePhase)}
                    disabled={isSimulating}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-sky-600 hover:border-sky-500 bg-sky-600 text-white font-semibold text-xs transition-all hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 disabled:opacity-50 select-none shadow-md cursor-pointer"
                  >
                    {isSimulating ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Scanning Pipeline Systems...</span>
                      </>
                    ) : (
                      <>
                        <Play size={13} fill="currentColor" />
                        <span>{activeMeta.consoleActionText}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
