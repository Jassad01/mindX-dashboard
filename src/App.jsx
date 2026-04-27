import React, { useState, useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import useStore from './store/useStore';
import BrandLogo from './components/BrandLogo';
import NeuralFab from './components/NeuralFab';
import AddTaskModal from './components/AddTaskModal';
import SettingsModal from './components/SettingsModal';
import TutorialModal from './components/TutorialModal';
import ConfirmModal from './components/ConfirmModal';
import TopNav from './components/TopNav';
import SpotlightEngine from './components/SpotlightEngine';
import EisenhowerView from './components/EisenhowerView';
import TaskBuilderView from './components/TaskBuilderView';
import WeeklyPlanView from './components/WeeklyPlanView';
import DashboardView from './components/DashboardView';
import PrintableView from './components/PrintableView';
import { supabase } from './supabaseClient';
import Auth from './components/Auth';
import CoachMark from './components/CoachMark';

const App = () => {
  // --- SUPABASE AUTH STATE ---
  const [session, setSession] = useState(null);
  const fetchTasks = useStore(state => state.fetchTasks);
  const fetchSchedule = useStore(state => state.fetchSchedule);

  const {
    tasks, setTasks,
    schedule: weeklySchedule, setSchedule: setWeeklySchedule,
    bioSettings, updateBioSettings: setBioSettings,
    dayTemplates, setDayTemplates
  } = useStore();

  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('matrix');

  // --- UI STATE ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [printData, setPrintData] = useState(null); 
  const [showTutorial, setShowTutorial] = useState(false); 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [jumpToTaskId, setJumpToTaskId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
  const [focusGuideActive, setFocusGuideActive] = useState(false);
  const [dashboardGuideActive, setDashboardGuideActive] = useState(false);

  // --- SPOTLIGHT TOUR STATE ---
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  // --- SUPABASE AUTH LISTENER ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    
    return () => subscription.unsubscribe();
  }, []);
  
  useEffect(() => {
    if (session) {
      fetchTasks();
      fetchSchedule();
    }
  }, [session, fetchTasks, fetchSchedule]);

  // --- INITIALIZATION ---
  useEffect(() => {
      const checkFirstTime = localStorage.getItem('mindExt_spotlightComplete') !== 'true';
      
      if (checkFirstTime) {
          setIsFirstTime(true);
          setShowTutorial(true);
      }

      const savedBio = localStorage.getItem('mindExt_bioSettings');
      if (savedBio) setBioSettings(JSON.parse(savedBio));

      const savedTemplates = localStorage.getItem('mindExt_dayTemplates');
      if (savedTemplates) {
          try { setDayTemplates(JSON.parse(savedTemplates)); } catch(e) {}
      }

      setIsLoaded(true);
  }, []);

  // --- PERSISTENCE ---
  useEffect(() => { if (isLoaded) localStorage.setItem('mindExt_bioSettings', JSON.stringify(bioSettings)); }, [bioSettings, isLoaded]);
  useEffect(() => { if (isLoaded) localStorage.setItem('mindExt_dayTemplates', JSON.stringify(dayTemplates)); }, [dayTemplates, isLoaded]);

  // --- TOUR NAVIGATION LOGIC ---
  const startSpotlightTour = async () => {
      setShowTutorial(false);
      setActiveTab('matrix');
      
      // NEW: Direct Database Injection for ALL tabs (Matrix, Planner, and Schedule)
      if (useStore.getState().tasks.length <= 1) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
              // 1. Inject Tasks (Gym task is set to in_focus: true so it appears in the Timeline!)
              await supabase.from('tasks').insert([
                  { user_id: user.id, title: "Example: Server Outage / Crisis", description: "Immediate deadline.", is_important: true, is_urgent: true, strategy_bypassed: true },
                  { 
                      user_id: user.id, 
                      title: "Example: Go to the Gym", 
                      description: "Long-term health goal. Needs a clear routine.", 
                      is_important: true, 
                      is_urgent: false,
                      in_focus: true, // <--- This links it to the FOCUS block automatically!
                      steps: [
                          { id: 101, text: "Buy gym membership", completed: true, sequence: 1, estimatedHours: 0.5 },
                          { id: 102, text: "Pack gym bag the night before", completed: false, sequence: 2, estimatedHours: 0.25, notes: "Include shoes, towel, and water bottle." },
                          { id: 103, text: "30 mins Cardio (Treadmill)", completed: false, sequence: 3, estimatedHours: 0.5 },
                          { id: 104, text: "30 mins Weightlifting", completed: false, sequence: 4, estimatedHours: 0.5 }
                      ]
                  },
                  { user_id: user.id, title: "Example: Routine Paperwork", description: "Low impact, needs doing now.", is_important: false, is_urgent: true },
                  { user_id: user.id, title: "Example: Mindless scrolling", description: "Zero impact. Eliminate.", is_important: false, is_urgent: false }
              ]);

              // 2. Inject Weekly Schedule (Using exact UI type identifiers)
              await supabase.from('schedule').insert([
                  { user_id: user.id, day_index: 0, title: "DAILY FLOW", type: 'routine', start_time: '07:00', end_time: '09:00', is_example: true, checklist: [{ id: 101, text: "make the bed", completed: false }, { id: 102, text: "breakfast", completed: false }, { id: 103, text: "check emails", completed: false }] },
                  { user_id: user.id, day_index: 0, title: "BUSY", type: 'work', start_time: '09:00', end_time: '17:00', is_example: true },
                  { user_id: user.id, day_index: 0, title: "FOCUS", type: 'prod', start_time: '17:00', end_time: '19:00', is_example: true },
                  { user_id: user.id, day_index: 0, title: "DAILY FLOW", type: 'routine', start_time: '19:00', end_time: '23:00', is_example: true, checklist: [{ id: 104, text: "make the food", completed: false }, { id: 105, text: "do the dishes", completed: false }, { id: 106, text: "family time", completed: false }] },
                  { user_id: user.id, day_index: 0, title: "FREE TIME", type: 'freetime', start_time: '23:00', end_time: '00:00', is_example: true }
              ]);

              // 3. Force the screen to download the full app experience instantly
              await fetchTasks();
              await fetchSchedule();
          }
      }

      // 4. Safely start the tour ONLY after everything is loaded and drawn on screen
      setTimeout(() => {
          setTourStep(1);
          setIsFirstTime(false);
      }, 800);
  };

  const handleNextTourStep = () => {
      if (tourStep === 5) {
          setTourStep(6);
      } else if (tourStep === 6) {
          setActiveTab('builder');
          setTourStep(8); // Matches the engine's jump to PROJECT LIST
      } else if (tourStep === 9) {
          setTourStep(10);
      } else if (tourStep === 10) {
          setActiveTab('weekplan');
          setTourStep(12); // Matches the engine's jump to THE TIMELINE
      } else if (tourStep === 12) {
          setTourStep(13);
      } else if (tourStep === 13) {
          setActiveTab('dashboard');
          setTourStep(15); // Matches the engine's jump to LASER FOCUS
      } else if (tourStep === 15) {
          setTourStep(0);
          setIsFirstTime(false);
          localStorage.setItem('mindExt_spotlightComplete', 'true');
          
          // NEW: Wipe the examples from the cloud to give the user a clean slate
          supabase.auth.getUser().then(({ data: { user } }) => {
              if (user) {
                  supabase.from('tasks').delete().like('title', 'Example:%').eq('user_id', user.id).then(() => fetchTasks());
                  supabase.from('schedule').delete().eq('is_example', true).eq('user_id', user.id).then(() => fetchSchedule());
              }
          });
      } else {
          setTourStep(prev => prev + 1);
      }
  };

  // --- CORE ACTIONS ---
  const addTask = (newTask) => {
      // 1. Add the task to the local state
      setTasks([newTask, ...useStore.getState().tasks]);
      
      // 2. If they haven't learned how to break tasks down yet, instantly warp them to the Planner!
      if (onboardingStep === 'CAPTURE' || onboardingStep === 'BREAKDOWN') {
          setTimeout(() => {
              setActiveTab('builder');
              setJumpToTaskId(newTask.id);
          }, 150);
      }
  };
  
  const recalculateTaskState = (task) => {
      if (!task.steps || task.steps.length === 0) return task;
      const treeMap = {};
      task.steps.forEach(s => {
          const pid = s.parentId || 'root';
          if (!treeMap[pid]) treeMap[pid] = [];
          treeMap[pid].push(s);
      });
      const computeNode = (stepId) => {
          const children = treeMap[stepId] || [];
          const step = task.steps.find(s => s.id === stepId);
          if (children.length === 0) return { completed: step.completed, hours: step.estimatedHours || 0 };
          let allDone = true, totalHrs = 0;
          children.forEach(c => {
              const res = computeNode(c.id);
              if (!res.completed) allDone = false;
              totalHrs += res.hours;
          });
          return { completed: allDone, hours: totalHrs };
      };
      const newSteps = task.steps.map(s => {
          const isParent = !!treeMap[s.id] && treeMap[s.id].length > 0;
          if (isParent) {
              const res = computeNode(s.id);
              return { ...s, completed: res.completed, estimatedHours: res.hours };
          }
          return s;
      });
      const rootNodes = treeMap['root'] || [];
      const newTotalHrs = rootNodes.reduce((acc, r) => acc + computeNode(r.id).hours, 0);
      return { ...task, steps: newSteps, estimatedHours: newTotalHrs };
  };

  const updateTask = async (updatedTask) => {
    const recalculated = recalculateTaskState(updatedTask);
    
    // 1. Update frontend instantly
    setTasks(useStore.getState().tasks.map(t => t.id === recalculated.id ? recalculated : t));
    setTaskToEdit(null); 
    
    // 2. Update cloud database
    await supabase.from('tasks').update({
      title: recalculated.title,
      description: recalculated.desc || '',
      is_important: recalculated.isImportant || false,
      is_urgent: recalculated.isUrgent || false,
      deadline: recalculated.deadline || null,
      steps: recalculated.steps || [],
      total_load: recalculated.totalLoad || 0,
      executed: recalculated.executed || 0,
      in_focus: recalculated.inFocus || false,
      strategy_bypassed: recalculated.strategyBypassed || false,
      completed: recalculated.completed || false
    }).eq('id', recalculated.id);
  };

  const deleteTask = async (id) => {
    // 1. Remove it from the screen instantly
    setTasks(useStore.getState().tasks.filter(t => t.id !== id));
    
    // 2. Only tell the cloud to delete if it's a real Cloud UUID (which always contains hyphens)
    if (typeof id === 'string' && id.includes('-')) {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) console.error("Cloud Delete Error:", error);
    }
  };
  
  const handleEdit = (task) => { setTaskToEdit(task); setIsModalOpen(true); };
  const handleToggleFocus = (id) => { setTasks(useStore.getState().tasks.map(t => t.id === id ? { ...t, inFocus: !t.inFocus } : t)); };

  const handleToggleTask = (id) => {
      setTasks(useStore.getState().tasks.map(t => {
          if (t.id === id) {
              const newCompleted = !t.completed;
              if (newCompleted) {
                  setTimeout(() => {
                      const currentTasks = useStore.getState().tasks;
                      const current = currentTasks.find(task => task.id === id);
                      if (current && current.completed) {
                          useStore.getState().setTasks(currentTasks.filter(task => task.id !== id));
                      }
                  }, 60000); 
              }
              return { ...t, completed: newCompleted };
          }
          return t;
      }));
  };

  const openNewTaskModal = () => { setTaskToEdit(null); setIsModalOpen(true); };
  const requestConfirm = (title, message, onConfirm) => { setConfirmDialog({ isOpen: true, title, message, onConfirm }); };
  const saveDayTemplate = (name, blocks) => setDayTemplates([...useStore.getState().dayTemplates, { id: Date.now(), name, blocks }]);
  const deleteDayTemplate = (id) => {
      requestConfirm("Delete Template", "Permanently delete this template?", () => setDayTemplates(useStore.getState().dayTemplates.filter(t => t.id !== id)));
  };

  // --- DYNAMIC ONBOARDING LOGIC (Must be calculated BEFORE hooks and returns) ---
  let onboardingStep = null;
  const isTourActive = tourStep > 0;

  if (!isTourActive) {
      if (tasks.length === 0) {
          onboardingStep = 'CAPTURE';
      } else {
          const isBreakdownComplete = tasks.some(t => {
              if (!t.steps || t.steps.length < 2) return false;
              const sortedById = [...t.steps].sort((a,b) => a.id - b.id);
              return sortedById[0].sequence !== 1;
          });
          
          if (!isBreakdownComplete) {
              onboardingStep = 'BREAKDOWN';
          } else {
              const hasGrowthBlock = weeklySchedule.some(b => b.type === 'prod' && !b.isExample);
              if (!hasGrowthBlock) {
                  onboardingStep = 'ALLOCATE';
              } else {
                  onboardingStep = 'EXECUTE';
              }
          }
      }
  }

  // NEW: Seamless Onboarding Transition
  // MUST be above the Gatekeeper so React hooks fire in the exact same order every time!
  useEffect(() => {
      if (onboardingStep === 'ALLOCATE' && activeTab === 'builder') {
          const timer = setTimeout(() => {
              setActiveTab('weekplan');
          }, 600); // 600ms delay lets them see the badge swap successfully before warping
          return () => clearTimeout(timer);
      }
  }, [onboardingStep, activeTab]);

  // --- THE GATEKEEPER ---
  if (!session) {
    return <Auth onLogin={setSession} />;
  }

  if (!isLoaded) return <div className="h-screen w-full bg-[#020617]"></div>;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView tasks={tasks} onUpdateTask={updateTask} bioSettings={bioSettings} onJumpToPlanner={(id) => { setJumpToTaskId(id); setActiveTab('builder'); }} dashboardGuideActive={dashboardGuideActive} onClearDashboardGuide={() => setDashboardGuideActive(false)} onboardingStep={onboardingStep} tourStep={tourStep} onNextTourStep={handleNextTourStep} />;
case 'matrix': return <EisenhowerView tasks={tasks} onToggle={handleToggleTask} onEdit={handleEdit} onDelete={deleteTask} onToggleFocus={handleToggleFocus} onboardingStep={onboardingStep} focusGuideActive={focusGuideActive} onClearFocusGuide={() => setFocusGuideActive(false)} tourStep={tourStep} onNextTourStep={handleNextTourStep} onJumpToDashboard={() => setActiveTab('dashboard')} />;      case 'builder': return <TaskBuilderView tasks={tasks} onUpdateTask={updateTask} onReorderTasks={setTasks} onToggleFocus={handleToggleFocus} jumpToTaskId={jumpToTaskId} clearJumpToTask={() => setJumpToTaskId(null)} onPrintReport={setPrintData} onboardingStep={onboardingStep} tourStep={tourStep} onNextTourStep={handleNextTourStep} />;
      case 'weekplan': return <WeeklyPlanView schedule={Array.isArray(weeklySchedule) ? weeklySchedule : []} setSchedule={setWeeklySchedule} bioSettings={bioSettings} onUpdateBioSettings={setBioSettings} tasks={tasks} onUpdateTask={updateTask} dayTemplates={dayTemplates} onSaveTemplate={saveDayTemplate} onDeleteTemplate={deleteDayTemplate} setActiveTab={setActiveTab} requestConfirm={requestConfirm} onboardingStep={onboardingStep} onActivateFocusGuide={() => setFocusGuideActive(true)} tourStep={tourStep} onNextTourStep={handleNextTourStep} />;
      default: return null;
    }
  };
  if (printData) return <PrintableView task={printData} onClose={() => setPrintData(null)} />;

  return (
    <div className="flex flex-col h-screen w-full bg-[#020617] font-sans text-slate-200 selection:bg-indigo-500/30 selection:text-indigo-200 overflow-hidden relative">
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>

      <TopNav activeTab={activeTab} setActiveTab={setActiveTab} tourStep={tourStep} onNextTourStep={handleNextTourStep} /> 

      <div className="fixed top-6 left-6 z-[150] flex items-center gap-3">
          <div className="relative w-12 h-12 bg-black/50 rounded-2xl flex items-center justify-center text-amber-400 border border-amber-500/30 shadow-[0_0_15px_rgba(251,191,36,0.15)] shrink-0">
              <BrandLogo size={28} className="bg-amber-400" />
          </div>
          <div className="hidden lg:flex flex-col items-start justify-center pt-0.5">
              <h1 className="text-2xl font-black tracking-tighter text-white leading-none">MIND<span className="text-amber-500 text-3xl">X</span></h1>
              <p className="font-serif italic text-[11px] tracking-wide bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] font-semibold mt-1">Your external mind</p>
          </div>
          <button onClick={() => setShowTutorial(true)} className="w-8 h-8 ml-1 bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/50 transition-all shadow-lg hover:shadow-[0_0_15px_rgba(251,191,36,0.2)]" title="Global System Guide">
              <HelpCircle size={16} />
          </button>
      </div>

      <NeuralFab 
        onClick={openNewTaskModal} 
        visible={activeTab === 'dashboard' || activeTab === 'matrix'}
        coachMark={
            (tourStep === 0 && onboardingStep === 'CAPTURE' && !isModalOpen)
                ? "Start here. Empty your mind into the system." 
                : (tourStep === 0 && focusGuideActive && activeTab === 'matrix' && !tasks.some(t => !t.isUrgent && t.isImportant) && !isModalOpen)
                    ? "Add an Important, non-urgent task to focus on."
                    : null
        }
      />
      
      <AddTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={addTask} 
        onUpdate={updateTask} 
        taskToEdit={taskToEdit} 
        onboardingStep={onboardingStep} 
      />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={bioSettings} onUpdate={setBioSettings} />
      <TutorialModal isOpen={showTutorial} onClose={() => setShowTutorial(false)} isFirstTime={isFirstTime} onStart={startSpotlightTour} />
      <ConfirmModal isOpen={confirmDialog.isOpen} title={confirmDialog.title} message={confirmDialog.message} onConfirm={confirmDialog.onConfirm} onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })} />

      <main className="flex-1 min-h-0 w-full overflow-hidden relative flex flex-col">
        <div className="absolute inset-0 bg-[#020617] z-0 pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-900/20 rounded-full blur-[120px] mix-blend-screen animate-pulse"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[100px] mix-blend-screen"></div>
        </div>
        
        <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden pt-20 pb-6 px-6 max-w-[1920px] mx-auto">
            {renderContent()}
        </div>
      </main>

      <SpotlightEngine step={tourStep} onNext={handleNextTourStep} />

    </div>
  );
};

export default App;