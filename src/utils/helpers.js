export const addTime = (timeStr, hoursToAdd) => {
    if (!timeStr) return "00:00";
    const [h, m] = timeStr.split(':').map(Number);
    const totalMinutes = h * 60 + m + (hoursToAdd * 60);
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = Math.floor(totalMinutes % 60);
    return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
};

export const getMins = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
};

export const minutesToTime = (minutes) => {
    const h = Math.floor(minutes / 60) % 24;
    const m = Math.floor(minutes % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const getDeadlineStatus = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const due = new Date(deadline);
    const diff = due - now;

    const hour = 1000 * 60 * 60;
    const day = hour * 24;

    if (diff < 0) {
        const daysOver = Math.floor(Math.abs(diff) / day);
        return { 
            text: daysOver > 0 ? `OVERDUE (+${daysOver}d)` : 'OVERDUE', 
            color: 'text-red-500 animate-pulse font-black', 
            border: 'border-red-500',
            bg: 'bg-red-500/20'
        };
    }

    if (diff < 24 * hour) {
        const hoursLeft = Math.floor(diff / hour);
        return { 
            text: `DUE IN ${hoursLeft}H`, 
            color: 'text-red-400 font-bold', 
            border: 'border-red-500/50',
            bg: 'bg-red-500/10'
        };
    }

    if (diff < 3 * day) {
        const daysLeft = Math.floor(diff / day);
        return { 
            text: `${daysLeft} DAYS LEFT`, 
            color: 'text-amber-400 font-bold', 
            border: 'border-amber-500/50',
            bg: 'bg-amber-500/10'
        };
    }

    return { 
        text: `DUE: ${due.toLocaleDateString(undefined, {month:'short', day:'numeric'})}`, 
        color: 'text-emerald-400 font-medium', 
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-500/10'
    };
};

export const calculateProgress = (task) => {
    if (!task || !task.steps || task.steps.length === 0) return 0;
    const leafSteps = task.steps.filter(s => {
         return !task.steps.some(other => other.parentId === s.id);
    });
    if (leafSteps.length === 0) return 0;
    
    const completed = leafSteps.filter(s => s.completed).length;
    return Math.round((completed / leafSteps.length) * 100);
};