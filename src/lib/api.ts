const API_URL = 'http://localhost:3002/api';

export const api = {
    getAirbases: () => fetch(`${API_URL}/airbases`).then(res => res.json()),
    getAirbaseById: (id: string) => fetch(`${API_URL}/airbases/${id}`).then(res => res.json()),
    getAircraft: () => fetch(`${API_URL}/aircraft`).then(res => res.json()),
    getIncidents: () => fetch(`${API_URL}/incidents`).then(res => res.json()),
    getWarehouse: () => fetch(`${API_URL}/warehouse`).then(res => res.json()),
    getSchedule: () => fetch(`${API_URL}/schedule`).then(res => res.json()),
    updateAirbase: async (id: string, data: Partial<any>) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ id, ...data }), 500); // Simulate network delay
      });
    },
    createAirbase: async (data: Partial<any>) => {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ id: `b-road-${Date.now()}`, ...data }), 500);
      });
    }
};
