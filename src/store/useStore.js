import { create } from 'zustand';
import { supabase } from '../supabaseClient';

let taskSyncTimer;

const useStore = create((set, get) => ({
  tasks: [],
  isSyncing: false,

  // --- CLOUD SYNC ACTIONS ---
  
  fetchTasks: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formattedTasks = data.map(task => ({
        ...task,
        isImportant: task.is_important,
        isUrgent: task.is_urgent,
        desc: task.description,
        totalLoad: task.total_load,
        inFocus: task.in_focus,
        strategyBypassed: task.strategy_bypassed
      }));
      set({ tasks: formattedTasks });
    }
  },

  setTasks: async (newTasksOrFn) => {
    const currentTasks = get().tasks;
    const updatedTasks = typeof newTasksOrFn === 'function' ? newTasksOrFn(currentTasks) : newTasksOrFn;

    // 1. Update UI INSTANTLY (No typing lag)
    set({ tasks: updatedTasks });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // 2. Handle NEW Task Addition (Immediate)
    if (updatedTasks.length > currentTasks.length) {
      const newTask = updatedTasks[0]; 
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ 
          user_id: user.id,
          title: newTask.title,
          description: newTask.desc || '',
          is_important: newTask.isImportant || false,
          is_urgent: newTask.isUrgent || false,
          deadline: newTask.deadline || null,
          steps: newTask.steps || [],
          total_load: newTask.totalLoad || 0,
          executed: newTask.executed || 0,
          in_focus: newTask.inFocus || false,
          strategy_bypassed: newTask.strategyBypassed || false,
          completed: newTask.completed || false
        }])
        .select(); 
      
      if (!error && data && data.length > 0) {
        set((state) => ({
          tasks: state.tasks.map((t, idx) => idx === 0 ? { ...t, id: data[0].id } : t)
        }));
      }
    } 
    // 3. Handle UPDATES / TYPING (Debounced - 1 second delay)
    else {
      clearTimeout(taskSyncTimer);
      taskSyncTimer = setTimeout(async () => {
        const changedTask = updatedTasks.find((t, i) => JSON.stringify(t) !== JSON.stringify(currentTasks[i]));
        if (!changedTask || typeof changedTask.id === 'number') return;

        await supabase.from('tasks').update({
          title: changedTask.title,
          description: changedTask.desc || '',
          is_important: changedTask.isImportant,
          is_urgent: changedTask.isUrgent,
          deadline: changedTask.deadline,
          steps: changedTask.steps,
          total_load: changedTask.totalLoad,
          executed: changedTask.executed,
          in_focus: changedTask.inFocus,
          strategy_bypassed: changedTask.strategyBypassed,
          completed: changedTask.completed
        }).eq('id', changedTask.id);
      }, 1000);
    }
  },

  deleteTask: async (id) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (!error) {
      set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
    }
  },

  // --- SETTINGS & BIO CLOUD SYNC ---
  bioSettings: {
    name: 'User',
    focusTime: '09:00',
    energyPeak: 'morning',
    wakeTime: '07:00',
    bedTime: '23:00'
  },

  fetchBioSettings: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('bio_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (!error && data) {
      set({ 
        bioSettings: {
          name: data.name,
          focusTime: data.focus_time,
          energyPeak: data.energy_peak,
          wakeTime: data.wake_time,
          bedTime: data.bed_time
        }
      });
    }
  },

  updateBioSettings: async (newSettings) => {
    set({ bioSettings: newSettings }); // Update UI instantly

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Upsert to Cloud
    await supabase.from('bio_settings').upsert([{
      user_id: user.id,
      name: newSettings.name,
      focus_time: newSettings.focusTime,
      energy_peak: newSettings.energyPeak,
      wake_time: newSettings.wakeTime,
      bed_time: newSettings.bedTime
    }]);
  },
  
  // --- SCHEDULE CLOUD SYNC ---
  schedule: [],

  fetchSchedule: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase.from('schedule').select('*').eq('user_id', user.id);

    if (!error && data) {
      const formatted = data.map(item => ({
        ...item,
        dayIndex: item.day_index,
        startTime: item.start_time,
        endTime: item.end_time,
        isExample: item.is_example
      }));
      set({ schedule: formatted });
    }
  },

  setSchedule: async (newScheduleOrFn) => {
    const currentSchedule = get().schedule || [];
    const resolvedSchedule = typeof newScheduleOrFn === 'function' ? newScheduleOrFn(currentSchedule) : newScheduleOrFn;
    const validSchedule = Array.isArray(resolvedSchedule) ? resolvedSchedule : [];
    
    set({ schedule: validSchedule }); 

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (validSchedule.length < currentSchedule.length) {
      const validIds = validSchedule.map(b => b.id);
      const deletedBlocks = currentSchedule.filter(b => !validIds.includes(b.id));
      for (let block of deletedBlocks) {
        if (typeof block.id === 'string' && block.id.includes('-')) {
          await supabase.from('schedule').delete().eq('id', block.id);
        }
      }
    }

    for (let block of validSchedule) {
      const isNew = typeof block.id === 'number' || !String(block.id).includes('-');
      const payload = {
        user_id: user.id,
        day_index: block.dayIndex || 0,
        title: block.title,
        type: block.type || 'freetime',
        start_time: block.startTime,
        end_time: block.endTime,
        checklist: block.checklist || [],
        is_example: block.isExample || false
      };

      if (isNew) {
        const { data } = await supabase.from('schedule').insert([payload]).select();
        if (data && data.length > 0) block.id = data[0].id;
      } else {
        await supabase.from('schedule').update(payload).eq('id', block.id);
      }
    }
    set({ schedule: [...validSchedule] }); 
  },
  
  dayTemplates: [],
  setDayTemplates: (templates) => set({ dayTemplates: templates }),
}));

export default useStore;