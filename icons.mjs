const strokes={
 transfer:'M3 7h14l-5-5M17 7l-5 5M21 17H7l5-5M7 17l5 5',
 clock:'M12 2a10 10 0 110 20A10 10 0 0112 2ZM12 6v6l4 2M5 12h1M18 12h1M12 18v1',
 pear:'M12 7c-4 0-3 4-5.6 6.4C2.6 17 5.7 22 12 22s9.4-5 5.6-8.6C15 11 16 7 12 7ZM12 7q0-3-3-5M12 6q2-5 7-4-2 5-7 4Z',
 mosaic:'M3 3h7v7H3zM14 14h7v7h-7zM14 3v7h7a7 7 0 00-7-7ZM3 14h7v7a7 7 0 01-7-7Z',
 envelope:'M2 5h20v14H2zM2 6l10 8 10-8M2 19l7-7M22 19l-7-7',
 arrow:'M5 19L19 5M5.5 5H19v13.5',
 down:'M12 3v18M4 13l8 8 8-8',
 right:'M3 12h18M13 4l8 8-8 8',
 top:'M12 21V3M4 11l8-8 8 8',
 copy:'M10 9h9a2 2 0 012 2v8a2 2 0 01-2 2h-9a2 2 0 01-2-2v-8a2 2 0 012-2ZM15 6V5a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h.5',
 boxes:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M6.7 4.7l10.1 4.9v4',
 sprout:'M12 22v-7C5 15 3 11 3 6c5 0 9 3 9 9Zm0-3C12 5 16 2 22 2c0 6-4 10-10 10Z',
 layers:'M2 6.6L12 2l10 4.6L12 11 2 6.6zM2 12l10 4.5L22 12M2 17.5l10 4.4 10-4.4',
 chart:'M2 3v18h20M6 16v-3m5 3V9m5 7v-5m5 5V4',
 route:'M7 5h11a3.5 3.5 0 110 7H6a3.5 3.5 0 100 7h11M7 5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0Zm15 14a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0Z',
 wrench:'M12.5 3.4l-8 4.7v8.5l7.5 4.5 7.5-4.5V8.1L12 3.4zM15.4 12.2a3.4 3.4 0 11-6.8 0 3.4 3.4 0 016.8 0Z',
 book:'M2 5c4-1.8 7-1.3 10 .3 3-1.6 6-2.1 10-.3v14c-4-1.8-7-1.3-10 .3C9 17.7 6 17.2 2 19ZM12 5.3v14',
 overlap:'M16 12a7 7 0 11-14 0 7 7 0 0114 0Zm6 0a7 7 0 11-14 0 7 7 0 0114 0Z',
 match:'M4 2h12l4 4v16H4zM15 2v5h5M8 13l3 3 5-6',
 bell:'M4 17c4-3 0-12 8-12s4 9 8 12H4ZM10 20a2.4 2.4 0 004 0M12 5V2',
 brackets:'M7 5l-5 7 5 7m10-14 5 7-5 7M14 3l-4 18',
 jersey:'M8 3a4 4 0 008 0l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
 ruler:'M3 15L15 3l6 6L9 21zM6 12l3 3m0-6 2 2m1-5 3 3',
 wave:'M2 12h4l3-9 5 18 4-9h4',
 play:'M6 4l13 8-13 8z',
 pause:'M8 5v14m8-14v14',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 next:'M4 5l10 7-10 7zM19 5v14',
 check:'M4 12l5 5L20 6',
 pin:'M5 10a7 7 0 1114 0c0 5-7 12-7 12S5 15 5 10ZM14 10a2 2 0 11-4 0 2 2 0 014 0Z',
 close:'M5 5l14 14M5 19L19 5',
 circle:'M12 2a10 10 0 110 20A10 10 0 0112 2ZM2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z'
}
export function icon(name){
  if(!Object.hasOwn(strokes,name))throw Error('Missing icon')
  return '<svg aria-hidden="true" class="icon '+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+strokes[name]+'"/></svg>'
}
export const mark='<svg aria-hidden="true" class="mark" viewBox="0 0 50 30" fill="currentColor"><path d="M3 2h20l-2 5H1Zm-2 10h22l-2 5H1Zm0 10h19l-2 5H1ZM27 2h5.7l-2.2 10H41l2.2-10H49l-5.5 25H38l2-10H29.5l-2.2 10h-5.6z"/></svg>'
