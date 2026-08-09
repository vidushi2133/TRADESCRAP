const API_URL = import.meta.env.VITE_API_URL;

export async function browseWaste() {
  const res = await fetch(`${API_URL}/api/waste`);
  if (!res.ok) throw new Error("Failed to load waste listings");
  return res.json();
}
export async function createWaste(data: {
     producer_id: number;
     description: string;
     quantity_kg: number;
     frequency: string;
     location: string;
   }) {
     const res = await fetch(`${API_URL}/api/waste`, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify(data),
     });
     if (!res.ok) throw new Error("Failed to create listing");
     return res.json();
   }
   export async function getDashboardStats() {
  const res = await fetch(`${API_URL}/api/dashboard/stats`);
  if (!res.ok) throw new Error("Failed to load dashboard stats");
  return res.json();
}

export async function getMatchHistory() {
  const res = await fetch(`${API_URL}/api/matches`);
  if (!res.ok) throw new Error("Failed to load match history");
  return res.json();
}
export async function transcribeAudio(audioBlob: Blob) {
  const formData = new FormData();
  formData.append("audio", audioBlob, "recording.webm");
  const res = await fetch(`${API_URL}/api/transcribe`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to transcribe audio");
  return res.json();
}
export async function getPendingWaste() {
  const res = await fetch(`${API_URL}/api/waste/pending`);
  if (!res.ok) throw new Error("Failed to load pending waste");
  return res.json();
}
export async function getMessages(matchId: number) {
  const res = await fetch(`${API_URL}/api/matches/${matchId}/messages`);
  if (!res.ok) throw new Error("Failed to load messages");
  return res.json();
}

export async function sendMessage(matchId: number, senderRole: string, content: string) {
  const res = await fetch(`${API_URL}/api/matches/${matchId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ match_id: matchId, sender_role: senderRole, content }),
  });
  if (!res.ok) throw new Error("Failed to send message");
  return res.json();
}
export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Invalid email or password");
  return res.json();
}