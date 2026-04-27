import React, { useState, useEffect, useRef } from 'react';

const EditableTime = ({ value, onChange, className }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value || "00:00");
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isEditing) setTempValue(value || "00:00");
    }, [value, isEditing]);

    const handleFocus = (e) => {
        e.stopPropagation();
        setIsEditing(true);
        setTimeout(() => inputRef.current?.select(), 10);
    };

    const handleChange = (e) => {
        let val = e.target.value.replace(/\D/g, ''); 
        
        if (val.length > 2) {
            val = val.substring(0, 2) + ':' + val.substring(2, 4);
        }
        
        if (val.length >= 2) {
            const hours = parseInt(val.substring(0, 2));
            if (hours > 23) val = '23' + val.substring(2);
        }
        if (val.length === 5) {
            const mins = parseInt(val.substring(3, 5));
            if (mins > 59) val = val.substring(0, 3) + '59';
        }

        setTempValue(val);
    };

    const handleBlur = () => {
        setIsEditing(false);
        let finalVal = tempValue;
        if (finalVal.length === 5) {
             const parts = finalVal.split(':');
             let h = parseInt(parts[0]);
             let m = parseInt(parts[1]);
             
             if (isNaN(h)) h = 0;
             if (isNaN(m)) m = 0;
             
             h = Math.max(0, Math.min(23, h));
             m = Math.max(0, Math.min(59, m));
             
             finalVal = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        } else {
             finalVal = value || "00:00";
        }
        
        if (finalVal !== value) {
            onChange(finalVal);
        }
        setTempValue(finalVal);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            inputRef.current?.blur();
        }
    };

    return isEditing ? (
        <input 
            ref={inputRef}
            type="text" 
            value={tempValue} 
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder="HH:MM"
            maxLength={5}
            className={`${className} bg-black/80 rounded border border-indigo-500/50 custom-time-input shadow-[0_0_10px_rgba(99,102,241,0.3)]`}
            style={{ padding: '0 2px', width: '42px' }}
            onClick={e => e.stopPropagation()}
        />
    ) : (
        <span 
            onClick={handleFocus}
            className={`${className} cursor-text inline-block hover:scale-105 transition-transform hover:text-indigo-400`}
            title="Edit time (24h)"
        >
            {value || "00:00"}
        </span>
    );
};

export default EditableTime;