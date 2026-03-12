import { airbases as initialMockData } from "@/data/mockData";

const API_URL = 'http://localhost:3002/api';

// Define initial mocked state fallback to seed localStorage if empty

export const api = {
    getAirbases: async () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const stored = localStorage.getItem('saab_airbases_data');
          if (stored) {
             resolve(JSON.parse(stored));
          } else {
             localStorage.setItem('saab_airbases_data', JSON.stringify(initialMockData));
             resolve(initialMockData);
          }
        }, 300);
      });
    },
    getAirbaseById: (id: string) => fetch(`${API_URL}/airbases/${id}`).then(res => res.json()),
    getAircraft: () => fetch(`${API_URL}/aircraft`).then(res => res.json()),
    getIncidents: () => fetch(`${API_URL}/incidents`).then(res => res.json()),
    getWarehouse: () => fetch(`${API_URL}/warehouse`).then(res => res.json()),
    getSchedule: () => fetch(`${API_URL}/schedule`).then(res => res.json()),
    updateAirbase: async (id: string, data: Partial<any>) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const stored = localStorage.getItem('saab_airbases_data');
          if (stored) {
             let bases = JSON.parse(stored);
             bases = bases.map((b: any) => b.id === id ? { ...b, ...data } : b);
             localStorage.setItem('saab_airbases_data', JSON.stringify(bases));
          }
          resolve({ id, ...data });
        }, 500); 
      });
    },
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
    }
};
