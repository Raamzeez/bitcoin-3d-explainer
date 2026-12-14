const paths = {
  book: 'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
  library: 'M3 4v16m4-16v16m4-14v14m4-16 6 15',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4v16l12-8z',
  expand: 'M3 9V4q0-1 1-1h5m6 0h5q1 0 1 1v5m0 6v5q0 1-1 1h-5m-6 0H4q-1 0-1-1v-5',
  shrink: 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  reset: 'M3 11a9 9 0 1 1 1.8 6M3 4v7h7',
  drag: 'M12 2a6.5 6.5 0 0 0-6.5 6.5v7a6.5 6.5 0 0 0 13 0v-7A6.5 6.5 0 0 0 12 2Zm0 4v4',
  close: 'M5 5l14 14m0-14L5 19',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  back: 'M21 12H4m7-7-7 7 7 7',
  Overview: 'M12 2 2.8 7.2v9.7L12 22l9.2-5.1V7.2L12 2Zm0 20V12L2.8 7.2M12 12l9.2-4.8',
  Wallets: 'M19 9V6H5a2 2 0 0 1-.25-4H17v4M3 4v14a2 2 0 0 0 2 2h14v-4m2-6h-5a3 3 0 0 0 0 6h5zM16.4 13h.2',
  Transactions: 'M3 7h17m-5-5 5 5-5 5M21 17H4m5 5-5-5 5-5',
  Nodes: 'M12 2a3 3 0 1 0 .01 0M5 16a3 3 0 1 0 .01 0m14 0a3 3 0 1 0 .01 0M4.5 16 10 7.5m4 0 5.5 8.5M8 19h8',
  Mining: 'm3 21 11-11m2-2 3-3m-14 0q10-2 14 10l2 4Q20 6 9 3z',
  Blockchain:
    'm12 2 5 2.8v5.5L12 13l-5-2.7V4.8L12 2Zm0 11v-5.5L7 4.8m5 2.7 5-2.7M7 10.3 2 13v5.5l5 2.8 5-2.8V13m-10 0 5 2.8 5-2.8m-5 2.8v5.5m5-2.8 5 2.8 5-2.8V13l-5-2.7M12 13l5 2.8 5-2.8m-5 2.8v5.5',
  Consensus: 'M12 2C9 4 6 5 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5c-2 0-5-1-8-3ZM8.5 12l2.5 2.5 5-5',
}
export const icon = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>'
