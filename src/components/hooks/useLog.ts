'use client';

import { useState } from 'react';

const useLog = () => {
  const [logEntries, setLogEntries] = useState<{ turn: number; playerName: string; cardName: string; cardText: string }[]>([]);

  const addLogEntry = (turn: number, playerName: string, cardName: string, cardText: string) => {
    const entry = { turn, playerName, cardName, cardText };
    setLogEntries((prevEntries) => [...prevEntries, entry]);
  };

  return { logEntries, addLogEntry };
};

export default useLog;
