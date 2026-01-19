'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Check, AlertCircle, ChevronRight, Dumbbell, Target, Clock } from 'lucide-react';

interface Exercise {
    id: string;
    name: string;
    sets: number;
    reps: number;
    weight: number;
    unit: string;
    notes?: string;
}

interface ActiveExercise extends Exercise {
    completed: boolean;
    actualSets: number;
    actualReps: number[];
    actualWeight: number;
    feeling: number;
    comment: string;
}

interface Session {
    workoutKey: string;
    date: string;
    exercises: ActiveExercise[];
}

interface Workout {
    name: string;
    subtitle: string;
    exercises: Exercise[];
}

interface WorkoutProgram {
    [key: string]: Workout;
}

interface DaySchedule {
    day: string;
    workout: string | null;
}

interface Suggestion {
    type: string;
    message: string;
}

const WORKOUT_PROGRAM: WorkoutProgram = {
    'push-a': {
        name: 'PUSH A',
        subtitle: 'Pecho + Hombro + Tríceps',
        exercises: [
            { id: 'bench-press', name: 'Press Banco Plano', sets: 5, reps: 10, weight: 27, unit: 'kg', notes: '13.5kg por lado' },
            { id: 'pec-fly', name: 'Mariposa', sets: 5, reps: 8, weight: 55, unit: 'lb', notes: 'Primeras 2 series: 10 reps' },
            { id: 'decline-pushups', name: 'Push Ups Declinados', sets: 5, reps: 10, weight: 0, unit: 'bw', notes: 'Al fallo' },
            { id: 'lateral-raises', name: 'Vuelos Laterales Unilateral', sets: 5, reps: 10, weight: 0, unit: 'kg', notes: 'Por brazo' }
        ]
    },
    'pull-a': {
        name: 'PULL A',
        subtitle: 'Amplitud + Poleas',
        exercises: [
            { id: 'lat-pulldown', name: 'Jalón al Pecho', sets: 5, reps: 10, weight: 65, unit: 'lb' },
            { id: 'barbell-row', name: 'Remo con Barra', sets: 5, reps: 10, weight: 27, unit: 'kg' },
            { id: 'pullover', name: 'Pullover Polea Alta', sets: 5, reps: 10, weight: 25, unit: 'lb' },
            { id: 'db-row', name: 'Remo Unilateral Mancuerna', sets: 5, reps: 10, weight: 10, unit: 'kg', notes: 'Por brazo' },
            { id: 'bicep-curl', name: 'Curl Bíceps', sets: 4, reps: 10, weight: 0, unit: 'kg', notes: 'Mancuernas hormigón' },
            { id: 'hammer-curl', name: 'Curl Martillo', sets: 5, reps: 10, weight: 0, unit: 'kg', notes: 'Mancuernas hormigón' }
        ]
    },
    'legs-a': {
        name: 'LEGS A',
        subtitle: 'Enfoque Cuádriceps',
        exercises: [
            { id: 'leg-extension', name: 'Extensiones Cuádriceps', sets: 5, reps: 10, weight: 65, unit: 'lb' },
            { id: 'rdl', name: 'Peso Muerto Rumano', sets: 4, reps: 10, weight: 27, unit: 'kg', notes: '13.5kg por lado' },
            { id: 'calf-raise', name: 'Elevación Talones', sets: 4, reps: 10, weight: 0, unit: 'bw' }
        ]
    },
    'push-b': {
        name: 'PUSH B',
        subtitle: 'Hombros + Tríceps',
        exercises: [
            { id: 'mil-press-uni', name: 'Press Militar Unilateral', sets: 5, reps: 10, weight: 0, unit: 'kg', notes: 'De pie' },
            { id: 'lateral-raises-b', name: 'Vuelos Laterales', sets: 5, reps: 10, weight: 0, unit: 'kg' },
            { id: 'close-bench', name: 'Press Banco Cerrado', sets: 5, reps: 10, weight: 0, unit: 'kg' },
            { id: 'overhead-ext', name: 'Overhead Extension Tríceps', sets: 5, reps: 10, weight: 15, unit: 'lb' },
            { id: 'pushups', name: 'Push Ups', sets: 6, reps: 10, weight: 0, unit: 'bw' }
        ]
    },
    'pull-b': {
        name: 'PULL B',
        subtitle: 'Densidad + Bíceps',
        exercises: [
            { id: 'barbell-row-sup', name: 'Remo Barra Agarre Supino', sets: 5, reps: 12, weight: 27, unit: 'kg', notes: '13.5kg por lado' },
            { id: 'close-pulldown', name: 'Jalón Agarre Cerrado', sets: 5, reps: 10, weight: 65, unit: 'lb' },
            { id: 'shrugs', name: 'Encogimientos', sets: 5, reps: 10, weight: 0, unit: 'kg', notes: 'Mancuernas cemento' },
            { id: 'upright-row', name: 'Remo al Pecho Codos Abiertos', sets: 5, reps: 10, weight: 47, unit: 'kg', notes: '23.5kg por lado' },
            { id: 'barbell-curl', name: 'Curl con Barra De Pie', sets: 5, reps: 10, weight: 20, unit: 'kg', notes: '10kg por lado' }
        ]
    },
    'legs-b': {
        name: 'LEGS B',
        subtitle: 'Posterior + Glúteo',
        exercises: [
            { id: 'deadlift', name: 'Peso Muerto', sets: 4, reps: 12, weight: 47, unit: 'kg', notes: '23.5kg por lado' },
            { id: 'reverse-lunge', name: 'Zancada Inversa', sets: 4, reps: 10, weight: 0, unit: 'kg', notes: 'Por pierna' },
            { id: 'hip-thrust', name: 'Puente Femoral', sets: 4, reps: 10, weight: 0, unit: 'kg', notes: 'Piernas en banco' },
            { id: 'calf-uni', name: 'Gemelos Unilateral', sets: 4, reps: 10, weight: 0, unit: 'bw' }
        ]
    }
};

const WEEK_SCHEDULE: DaySchedule[] = [
    { day: 'Lunes', workout: 'push-a' },
    { day: 'Martes', workout: 'pull-a' },
    { day: 'Miércoles', workout: 'legs-a' },
    { day: 'Jueves', workout: 'push-b' },
    { day: 'Viernes', workout: 'pull-b' },
    { day: 'Sábado', workout: 'legs-b' },
    { day: 'Domingo', workout: null }
];

interface ActiveSession {
    workoutKey: string;
    date: string;
    exercises: ActiveExercise[];
}

const WorkoutTracker: React.FC = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
    const [view, setView] = useState<'calendar' | 'session' | 'history'>('calendar');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const stored = localStorage.getItem('workout-sessions');
        if (stored) {
            setSessions(JSON.parse(stored));
        }
    }, []);

    useEffect(() => {
        if (isClient) {
            localStorage.setItem('workout-sessions', JSON.stringify(sessions));
        }
    }, [sessions, isClient]);

    const startSession = (workoutKey: string) => {
        const workout = WORKOUT_PROGRAM[workoutKey];
        setActiveSession({
            workoutKey,
            date: new Date().toISOString(),
            exercises: workout.exercises.map(ex => ({
                ...ex,
                completed: false,
                actualSets: 0,
                actualReps: Array(ex.sets).fill(0),
                actualWeight: ex.weight,
                feeling: 3,
                comment: ''
            }))
        });
        setView('session');
    };

    const updateExercise = (exIndex: number, field: keyof ActiveExercise, value: number | string | boolean) => {
        setActiveSession(prev => {
            if (!prev) return null;
            const exercises = [...prev.exercises];
            exercises[exIndex] = { ...exercises[exIndex], [field]: value };
            return { ...prev, exercises };
        });
    };

    const updateSetReps = (exIndex: number, setIndex: number, reps: string) => {
        setActiveSession(prev => {
            if (!prev) return null;
            const updated = { ...prev };
            updated.exercises[exIndex].actualReps[setIndex] = parseInt(reps) || 0;
            return updated;
        });
    };

    const completeSession = () => {
        if (activeSession) {
            setSessions(prev => [...prev, activeSession]);
        }
        setActiveSession(null);
        setView('calendar');
    };

    const getProgressionSuggestion = (exerciseId: string): Suggestion | null => {
        const exerciseSessions = sessions
            .flatMap(s => s.exercises)
            .filter(e => e.id === exerciseId)
            .slice(-3);

        if (exerciseSessions.length < 2) return null;

        const lastSession = exerciseSessions[exerciseSessions.length - 1];
        const validReps = lastSession.actualReps.filter(r => r > 0);
        const avgReps = validReps.length > 0 ? validReps.reduce((sum, r) => sum + r, 0) / validReps.length : 0;
        const completedSets = validReps.length;
        const avgFeeling = exerciseSessions.reduce((sum, s) => sum + s.feeling, 0) / exerciseSessions.length;

        if (completedSets >= lastSession.sets && avgFeeling >= 3) {
            if (avgReps >= 12) {
                if (lastSession.sets < 6) {
                    return { type: 'add-set', message: `Agregar +1 serie (${lastSession.sets} → ${lastSession.sets + 1})` };
                } else {
                    return { type: 'increase-weight', message: 'Intentar aumentar peso o cambiar ejercicio' };
                }
            } else if (avgReps >= 8) {
                return { type: 'add-rep', message: `Aumentar repes (promedio: ${avgReps.toFixed(1)} → ${Math.ceil(avgReps) + 1})` };
            }
        }

        if (avgFeeling < 2) {
            return { type: 'deload', message: 'Reducir volumen o peso 10%' };
        }

        return { type: 'maintain', message: `Mantener ${completedSets}x${avgReps.toFixed(0)} - Sensación OK` };
    };

    const getExerciseHistory = (exerciseId: string): ActiveExercise[] => {
        return sessions
            .flatMap(s => s.exercises)
            .filter(e => e.id === exerciseId)
            .slice(-5);
    };

    const exportToJSON = () => {
        const dataStr = JSON.stringify(sessions, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `workout-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const exportToCSV = () => {
        const headers = ['Fecha', 'Dia_Semana', 'Workout', 'Ejercicio', 'Series_Completadas', 'Reps_Por_Serie', 'Peso', 'Unidad', 'Sensacion', 'Comentario'];
        const rows = sessions.flatMap(session => {
            const date = new Date(session.date);
            const dateStr = date.toISOString().split('T')[0];
            const dayName = WEEK_SCHEDULE.find(d => d.workout === session.workoutKey)?.day || '';
            const workoutName = WORKOUT_PROGRAM[session.workoutKey].name;

            return session.exercises.map(ex => {
                const repsStr = ex.actualReps.filter(r => r > 0).join('-');
                return [
                    dateStr,
                    dayName,
                    workoutName,
                    ex.name,
                    ex.actualReps.filter(r => r > 0).length,
                    repsStr,
                    ex.actualWeight || ex.weight,
                    ex.unit,
                    ex.feeling,
                    `"${ex.comment.replace(/"/g, '""')}"`
                ].join(',');
            });
        });

        const csv = [headers.join(','), ...rows].join('\n');
        const dataBlob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `workout-data-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (!isClient) {
        return null;
    }

    if (view === 'calendar') {
        const today = new Date().getDay();
        const todayIndex = today === 0 ? 6 : today - 1;

        return (
            <main className="app">
                <header className="header">
                    <div className="header-content">
                        <Dumbbell size={32} strokeWidth={2.5} />
                        <div>
                            <h1>PPL x2</h1>
                            <p>Push Pull Legs — Semana 2</p>
                        </div>
                    </div>
                </header>

                <section className="week-grid">
                    {WEEK_SCHEDULE.map((day, index) => {
                        const isToday = index === todayIndex;
                        const workout = day.workout ? WORKOUT_PROGRAM[day.workout] : null;
                        const completed = day.workout && sessions.some(s =>
                            s.workoutKey === day.workout &&
                            new Date(s.date).toDateString() === new Date().toDateString()
                        );

                        return (
                            <article
                                key={day.day}
                                className={`day-card ${isToday ? 'today' : ''} ${completed ? 'completed' : ''} ${!workout ? 'rest' : ''}`}
                                onClick={() => workout && !completed && startSession(day.workout as string)}
                            >
                                <div className="day-header">
                                    <span className="day-name">{day.day}</span>
                                    {completed && <Check size={20} strokeWidth={3} />}
                                    {isToday && !completed && <Clock size={20} strokeWidth={2.5} />}
                                </div>

                                {workout ? (
                                    <>
                                        <h3>{workout.name}</h3>
                                        <p>{workout.subtitle}</p>
                                        <div className="exercise-count">
                                            {workout.exercises.length} ejercicios
                                        </div>
                                    </>
                                ) : (
                                    <div className="rest-day">
                                        <p>Descanso</p>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </section>

                <section className="history-section">
                    <button
                        className="history-btn"
                        onClick={() => setView('history')}
                    >
                        <TrendingUp size={20} />
                        Ver Historial & Progresión
                        <ChevronRight size={20} />
                    </button>

                    {sessions.length > 0 && (
                        <div className="export-buttons">
                            <button className="export-btn" onClick={exportToJSON}>
                                Exportar JSON
                            </button>
                            <button className="export-btn" onClick={exportToCSV}>
                                Exportar CSV
                            </button>
                        </div>
                    )}
                </section>
            </main>
        );
    }

    if (view === 'session' && activeSession) {
        const workout = WORKOUT_PROGRAM[activeSession.workoutKey];

        return (
            <main className="app session-view">
                <header className="session-header">
                    <button onClick={() => setView('calendar')} className="back-btn">
                        ← Volver
                    </button>
                    <div>
                        <h1>{workout.name}</h1>
                        <p>{workout.subtitle}</p>
                    </div>
                </header>

                <section className="exercises-list">
                    {activeSession.exercises.map((exercise, index) => {
                        const suggestion = getProgressionSuggestion(exercise.id);

                        return (
                            <article key={exercise.id} className="exercise-card">
                                <div className="exercise-header">
                                    <h3>{exercise.name}</h3>
                                    <span className="target">{exercise.sets}x{exercise.reps}</span>
                                </div>

                                {exercise.notes && (
                                    <p className="exercise-notes">{exercise.notes}</p>
                                )}

                                <div className="exercise-inputs">
                                    <div className="input-group">
                                        <label>Peso Usado</label>
                                        <input
                                            type="number"
                                            step="0.5"
                                            value={exercise.actualWeight}
                                            onChange={(e) => updateExercise(index, 'actualWeight', parseFloat(e.target.value) || 0)}
                                            placeholder={`${exercise.weight}${exercise.unit}`}
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label>Target</label>
                                        <div className="weight-display">
                                            {exercise.sets}x{exercise.reps} · {exercise.weight > 0 ? `${exercise.weight}${exercise.unit}` : exercise.unit.toUpperCase()}
                                        </div>
                                    </div>
                                </div>

                                <div className="sets-grid">
                                    <label>Repeticiones por Serie</label>
                                    <div className="sets-inputs">
                                        {Array.from({ length: exercise.sets }).map((_, setIndex) => (
                                            <div key={setIndex} className="set-input">
                                                <span className="set-label">S{setIndex + 1}</span>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="50"
                                                    value={exercise.actualReps[setIndex] || ''}
                                                    onChange={(e) => updateSetReps(index, setIndex, e.target.value)}
                                                    placeholder={exercise.reps.toString()}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="feeling-selector">
                                    <label>Sensación</label>
                                    <div className="feeling-buttons">
                                        {[1, 2, 3, 4, 5].map(level => (
                                            <button
                                                key={level}
                                                className={`feeling-btn ${exercise.feeling === level ? 'active' : ''}`}
                                                onClick={() => updateExercise(index, 'feeling', level)}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="feeling-labels">
                                        <span>Mal</span>
                                        <span>Excelente</span>
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label>Comentarios</label>
                                    <textarea
                                        placeholder="Técnica, dolores, observaciones..."
                                        value={exercise.comment}
                                        onChange={(e) => updateExercise(index, 'comment', e.target.value)}
                                        rows={2}
                                    />
                                </div>

                                {suggestion && (
                                    <div className={`suggestion ${suggestion.type}`}>
                                        <Target size={16} />
                                        <span>{suggestion.message}</span>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </section>

                <button className="complete-btn" onClick={completeSession}>
                    Completar Sesión
                </button>
            </main>
        );
    }

    if (view === 'history') {
        const exerciseIds = Object.values(WORKOUT_PROGRAM)
            .flatMap(w => w.exercises.map(e => e.id));
        const uniqueExercises = [...new Set(exerciseIds)];

        return (
            <main className="app history-view">
                <header className="session-header">
                    <button onClick={() => setView('calendar')} className="back-btn">
                        ← Volver
                    </button>
                    <div>
                        <h1>Historial</h1>
                        <p>{sessions.length} sesiones registradas</p>
                    </div>
                </header>

                <section className="history-list">
                    {uniqueExercises.map(exId => {
                        const history = getExerciseHistory(exId);
                        if (history.length === 0) return null;

                        const lastPerformance = history[history.length - 1];
                        const exerciseName = lastPerformance.name;

                        return (
                            <article key={exId} className="history-card">
                                <h3>{exerciseName}</h3>

                                <div className="history-stats">
                                    {history.map((session, idx) => {
                                        const completedSets = session.actualReps.filter(r => r > 0).length;
                                        const repsDisplay = session.actualReps.filter(r => r > 0).join('-') || 'N/A';

                                        return (
                                            <div key={idx} className="stat-row">
                                                <span className="stat-date">
                                                    Sesión {idx + 1}
                                                </span>
                                                <span className="stat-value">
                                                    {completedSets}x({repsDisplay}) · {session.actualWeight || session.weight}{session.unit}
                                                </span>
                                                <span className={`stat-feeling feeling-${session.feeling}`}>
                                                    {session.feeling}/5
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {lastPerformance.comment && (
                                    <div className="last-comment">
                                        <AlertCircle size={14} />
                                        <p>{lastPerformance.comment}</p>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </section>
            </main>
        );
    }

    return null;
};

export default WorkoutTracker;
