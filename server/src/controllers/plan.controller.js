import prisma from '../prisma.js';

const ISO_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const getWeeklyPlan = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (req.user.role !== 'ADMIN' && req.user.id !== userId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const today = new Date();
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(today.getDate() - 14);

    // 1. Active routine
    const routine = await prisma.routine.findFirst({
      where: { userId, endDate: { gte: today } },
      include: { exercises: true },
      orderBy: { startDate: 'desc' }
    });

    // 2. Exercise logs from last 14 days (via patient's routine IDs)
    const routineIds = await prisma.routine
      .findMany({ where: { userId }, select: { id: true } })
      .then((rs) => rs.map((r) => r.id));

    const exerciseIds = routineIds.length
      ? await prisma.exercise
          .findMany({ where: { routineId: { in: routineIds } }, select: { id: true } })
          .then((es) => es.map((e) => e.id))
      : [];

    const exerciseLogs = exerciseIds.length
      ? await prisma.exerciseLog.findMany({
          where: { exerciseId: { in: exerciseIds }, date: { gte: twoWeeksAgo } },
          orderBy: { date: 'desc' }
        })
      : [];

    // 3. Cardio logs from last 14 days
    const cardioLogs = await prisma.cardioLog.findMany({
      where: { userId, date: { gte: twoWeeksAgo } },
      orderBy: { date: 'desc' }
    });

    // 4. RPE trend (last 7 days)
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    const recentLogs = exerciseLogs.filter((l) => new Date(l.date) >= weekAgo);
    const avgRpe =
      recentLogs.length > 0
        ? recentLogs.reduce((sum, l) => sum + l.rpe, 0) / recentLogs.length
        : 0;

    let intensitySignal, weekTip;
    if (avgRpe === 0) {
      intensitySignal = 'start';
      weekTip = 'Sin registros recientes. Comienza con pesos moderados y enfócate en la técnica.';
    } else if (avgRpe > 8.5) {
      intensitySignal = 'deload';
      weekTip = `RPE promedio ${avgRpe.toFixed(1)} — Semana de descarga recomendada. Reduce el peso un 10-15 %.`;
    } else if (avgRpe >= 7) {
      intensitySignal = 'maintain';
      weekTip = `RPE promedio ${avgRpe.toFixed(1)} — Zona óptima. Mantén la carga actual.`;
    } else {
      intensitySignal = 'increase';
      weekTip = `RPE promedio ${avgRpe.toFixed(1)} — Zona cómoda. Considera aumentar la carga gradualmente.`;
    }

    // 5. Group routine exercises by day name
    const exercisesByDay = {};
    if (routine) {
      for (const ex of routine.exercises) {
        if (!exercisesByDay[ex.day]) exercisesByDay[ex.day] = [];
        exercisesByDay[ex.day].push(ex);
      }
    }

    // 6. Build 7-day plan starting from today
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const isoDay = date.getDay() === 0 ? 7 : date.getDay(); // 1=Mon … 7=Sun
      const dayName = ISO_DAYS[isoDay - 1];

      const dayExercises = exercisesByDay[dayName] || [];
      const hasCardioPattern = cardioLogs.some((cl) => {
        const d = new Date(cl.date);
        return (d.getDay() === 0 ? 7 : d.getDay()) === isoDay;
      });

      let type, focus, intensity, tip;

      if (dayExercises.length > 0) {
        type = 'training';
        const groups = [...new Set(dayExercises.map((e) => e.dayTitle).filter(Boolean))];
        focus = groups.length ? groups.join(' · ') : dayExercises.map((e) => e.name).slice(0, 2).join(' · ');

        if (intensitySignal === 'deload') {
          intensity = 'Baja';
          tip = 'Semana de descarga — reduce el peso y enfócate en la técnica.';
        } else if (intensitySignal === 'increase') {
          intensity = 'Alta';
          tip = 'Progresión recomendada — agrega 2.5-5 kg si el último set fue limpio.';
        } else if (intensitySignal === 'start') {
          intensity = 'Media';
          tip = 'Primera sesión — prioriza forma y rango de movimiento.';
        } else {
          intensity = 'Alta';
          tip = 'Mantén el peso de la sesión anterior.';
        }
      } else if (hasCardioPattern) {
        type = 'cardio';
        focus = 'Cardio activo';
        intensity = 'Media';
        tip = 'Día de cardio según tu patrón habitual.';
      } else {
        type = 'rest';
        focus = 'Recuperación activa';
        intensity = '—';
        tip = 'Descansa, estira y mantén los hábitos de hidratación.';
      }

      days.push({
        date: date.toISOString().slice(0, 10),
        dayOfWeek: dayName,
        isToday: i === 0,
        type,
        focus,
        exercises: dayExercises.map((e) => ({
          id: e.id,
          name: e.name,
          sets: e.sets,
          reps: e.reps,
          tips: e.tips
        })),
        intensity,
        tip
      });
    }

    const trainingDays = days.filter((d) => d.type === 'training').length;
    const restDays = days.filter((d) => d.type === 'rest').length;
    const cardioDays = days.filter((d) => d.type === 'cardio').length;

    return res.json({
      success: true,
      data: {
        planDate: today.toISOString().slice(0, 10),
        routine: routine ? { id: routine.id, title: routine.title } : null,
        weekSummary: {
          trainingDays,
          restDays,
          cardioDays,
          avgRpe: avgRpe ? parseFloat(avgRpe.toFixed(1)) : null,
          intensitySignal,
          tip: weekTip
        },
        days
      }
    });
  } catch (error) {
    console.error('getWeeklyPlan error', error);
    return res.status(500).json({ success: false, message: 'Failed to generate weekly plan' });
  }
};
