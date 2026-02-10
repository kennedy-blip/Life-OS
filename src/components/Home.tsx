import React, { useEffect, useState } from 'react';
import { format, differenceInSeconds, startOfDay, endOfDay } from 'date-fns';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { MapPin, Battery, Bell } from 'lucide-react';

export const Home = () => {
  const [time, setTime] = useState(new Date());
  const { alerts, userStatus, updateUserStatus } = useStore();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Request real-time location
  useEffect(() => {
    if (!('geolocation' in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        updateUserStatus({
          location: 'Live Location',
          coords: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          },
        });
      },
      () => {
        // On error, keep generic location label
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [updateUserStatus]);

  const dayStart = startOfDay(time);
  const dayEnd = endOfDay(time);
  const totalSeconds = differenceInSeconds(dayEnd, dayStart);
  const passedSeconds = differenceInSeconds(time, dayStart);
  const progress = (passedSeconds / totalSeconds) * 100;

  return (
    <div className="h-full w-full p-6 space-y-8 pb-32 overflow-y-auto">
      {/* Header / Status */}
      <div className="flex justify-between items-center bg-white/50 backdrop-blur-md p-4 rounded-3xl border border-white/60 shadow-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <MapPin size={18} className="text-indigo-500" />
          <div className="flex flex-col">
            <span className="text-sm font-medium">
              {userStatus.coords
                ? `${userStatus.coords.latitude.toFixed(4)}, ${userStatus.coords.longitude.toFixed(4)}`
                : userStatus.location}
            </span>
            {userStatus.coords && (
              <span className="text-[10px] text-slate-400">
                ±{Math.round(userStatus.coords.accuracy)}m accuracy
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Battery size={18} className="text-green-500" />
          <span className="text-sm font-medium">{userStatus.energy}% Energy</span>
        </div>
      </div>

      {/* Gamification / Streak Banner */}
      <div className="mx-auto w-full max-w-sm bg-gradient-to-r from-orange-400 to-pink-500 rounded-2xl p-0.5 shadow-lg shadow-orange-200 transform hover:scale-105 transition-transform duration-300">
        <div className="bg-white/95 rounded-[14px] p-3 flex justify-between items-center">
           <div className="flex items-center gap-3">
             <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center text-2xl">🔥</div>
             <div>
               <p className="text-xs text-slate-500 font-bold uppercase">Daily Streak</p>
               <p className="text-lg font-black text-slate-800">12 Days</p>
             </div>
           </div>
           <div className="text-right">
             <p className="text-xs text-slate-500 font-bold uppercase">Level 5</p>
             <div className="w-20 h-2 bg-slate-100 rounded-full mt-1 overflow-hidden">
               <div className="h-full bg-orange-500 w-[70%]"></div>
             </div>
           </div>
        </div>
      </div>

      {/* 3D Clock / Progress Container */}
      <div className="relative aspect-square max-w-[300px] mx-auto">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-white rounded-full shadow-[20px_20px_60px_#d1d5db,-20px_-20px_60px_#ffffff] flex items-center justify-center">
          
          {/* Progress Ring */}
          <svg className="w-[90%] h-[90%] transform -rotate-90 drop-shadow-lg">
            <circle
              cx="50%"
              cy="50%"
              r="45%"
              className="fill-none stroke-slate-100"
              strokeWidth="20"
            />
            <motion.circle
              cx="50%"
              cy="50%"
              r="45%"
              className="fill-none stroke-indigo-500"
              strokeWidth="20"
              strokeDasharray="283" // Approximate circumference
              strokeDashoffset={283 - (283 * progress) / 100}
              strokeLinecap="round"
              initial={{ strokeDashoffset: 283 }}
              animate={{ strokeDashoffset: 283 - (283 * progress) / 100 }}
              transition={{ duration: 1 }}
            />
          </svg>

          {/* Inner Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-700">
            <h1 className="text-5xl font-bold tracking-tighter drop-shadow-sm">
              {format(time, 'HH:mm')}
            </h1>
            <p className="text-lg text-slate-500 font-medium">
              {format(time, 'EEEE, MMM do')}
            </p>
            <div className="mt-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
              {Math.round(progress)}% of Day
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 px-2">Smart Alerts</h3>
        {alerts.length === 0 ? (
          <div className="p-4 bg-white/60 rounded-2xl text-center text-slate-500 border border-white/40">
            No active alerts. You're on track!
          </div>
        ) : (
          alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-lg border-l-4 border-indigo-500"
            >
              <div className="p-3 bg-indigo-50 rounded-full text-indigo-600">
                <Bell size={20} />
              </div>
              <div>
                <p className="font-semibold text-slate-800">{alert.message}</p>
                <p className="text-xs text-slate-400">{format(new Date(alert.timestamp), 'h:mm a')}</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
