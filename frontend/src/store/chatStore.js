import { create } from 'zustand';

const useChatStore = create((set, get) => ({
  messages: [],
  modelProvider: 'claude',
  setModelProvider: (provider) => set({ modelProvider: provider }),
  sendMessage: async (text, token) => {
    set((s) => ({ messages: [...s.messages, { role: 'user', content: text }] }));
    set((s) => ({ messages: [...s.messages, { role: 'assistant', content: '', receiving: true }] }));
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: [{ role: 'user', content: text }], modelProvider: get().modelProvider }),
      });
      
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Server returned ${res.status}: ${errText}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (dataStr === '[DONE]') {
              set((s) => {
                const msgs = [...s.messages];
                msgs[msgs.length - 1].receiving = false;
                return { messages: msgs };
              });
              continue;
            }

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                set((s) => {
                  const msgs = [...s.messages];
                  msgs[msgs.length - 1].content += parsed.text;
                  return { messages: msgs };
                });
              }
            } catch (e) {
              // Ignore parse errors from partial chunks
            }
          }
        }
      }
    } catch {
      set((s) => {
        const msgs = [...s.messages];
        msgs[msgs.length - 1] = { role: 'assistant', content: 'Error reaching AI server.', receiving: false };
        return { messages: msgs };
      });
    }
  },
}));

export default useChatStore;
