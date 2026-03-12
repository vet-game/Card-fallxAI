export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const exitToMenu = (): void => {
  clearSession();
  window.location.href = '/';
};

export const resetGame = (): void => {
  clearSession();
  window.location.reload();
};

export const startLevel = (): void => {
  window.location.reload();
};

const clearSession = (): void => {
  sessionStorage.removeItem('level');
  sessionStorage.removeItem('power');
  sessionStorage.removeItem('mode');
};

export const jumpToLevel = (level: string = '1'): void => {
  sessionStorage.setItem('level', level);
  window.location.reload();
};
