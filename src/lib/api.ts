import { airbases as initialMockData } from "@/data/mockData";

const API_URL = `http://${window.location.hostname}:3002/api`;

// Define initial mocked state fallback to seed localStorage if empty

export const api = {
    // Read endpoints
    getAirbases: () => fetch(`${API_URL}/airbases`).then(res => res.json()),
    getAirbaseById: (id: string) => fetch(`${API_URL}/airbases/${id}`).then(res => res.json()),
    getAircraft: () => fetch(`${API_URL}/aircraft`).then(res => res.json()),
    getIncidents: () => fetch(`${API_URL}/incidents`).then(res => res.json()),
    getWarehouse: () => fetch(`${API_URL}/warehouse`).then(res => res.json()),
    getSchedule: () => fetch(`${API_URL}/schedule`).then(res => res.json()),
    getCyberThreats: () => fetch(`${API_URL}/cyber-threats`).then(res => res.json()),
    getNotifications: () => fetch(`${API_URL}/notifications`).then(res => res.json()),

    markNotificationRead: (id: string) =>
        fetch(`${API_URL}/notifications/${id}/read`, { method: 'PATCH' }).then(res => res.json()),

    markAllNotificationsRead: () =>
        fetch(`${API_URL}/notifications/read-all`, { method: 'POST' }).then(res => res.json()),

    clearNotification: (id: string) =>
        fetch(`${API_URL}/notifications/${id}`, { method: 'DELETE' }).then(res => res.json()),

    createNotification: (data: { type: string; title: string; message: string }) =>
        fetch(`${API_URL}/notifications`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    createScheduleEvent: (data: { baseId: string; aircraftId?: string; title: string; type: string; startTime: string | Date; endTime: string | Date; description: string; location?: string }) =>
        fetch(`${API_URL}/schedule`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    updateAirbase: (id: string, data: Partial<any>) =>
        fetch(`${API_URL}/airbases/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    createAirbase: async (data: Partial<any>) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const newId = `b-road-${Date.now()}`;
          const newBase = { id: newId, ...data };
          const stored = localStorage.getItem('saab_airbases_data');
          if (stored) {
             let bases = JSON.parse(stored);
             bases.push(newBase);
             localStorage.setItem('saab_airbases_data', JSON.stringify(bases));
          }
          resolve(newBase);
        }, 500);
      });
    },
    getIncidentAnalysis: (id: number) => fetch(`${API_URL}/incidents/${id}/analysis`).then(res => res.json()),

    // Mutation endpoints (used by simulation engine)
    createIncident: (data: { baseId: string; title: string; description: string; severity: string }) =>
        fetch(`${API_URL}/incidents`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    resolveIncident: (id: number) =>
        fetch(`${API_URL}/incidents/${id}/resolve`, { method: 'PATCH' }).then(res => res.json()),

    updateAircraft: (id: string, data: { status?: string; flightHours?: number; currentBaseId?: string; targetBaseId?: string | null; maintenanceEta?: string | null }) =>
        fetch(`${API_URL}/aircraft/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    updateWarehouseItem: (id: number, data: { currentStock?: number }) =>
        fetch(`${API_URL}/warehouse/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),

    resetSimulation: () =>
        fetch(`${API_URL}/simulation/reset`, { method: 'POST' }).then(res => res.json()),
};
