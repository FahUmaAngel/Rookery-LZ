const API_URL = `http://${window.location.hostname}:3002/api`;

export const api = {
    getAirbases: () => fetch(`${API_URL}/airbases`).then(res => res.json()),
    getAirbaseById: (id: string) => fetch(`${API_URL}/airbases/${id}`).then(res => res.json()),
    getAircraft: () => fetch(`${API_URL}/aircraft`).then(res => res.json()),
    getIncidents: () => fetch(`${API_URL}/incidents`).then(res => res.json()),
    getWarehouse: () => fetch(`${API_URL}/warehouse`).then(res => res.json()),
    getSchedule: () => fetch(`${API_URL}/schedule`).then(res => res.json()),
    getIncidentAnalysis: (id: number) => fetch(`${API_URL}/incidents/${id}/analysis`).then(res => res.json()),
};
