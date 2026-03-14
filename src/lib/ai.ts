const OPENROUTER_API_KEY = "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";

function cleanJsonResponse(rawContent: string): any {
  // Strip json markdown blocks if the AI includes them accidentally
  let cleaned = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();
  // Attempt to find the first '{' and last '}' to prune prefix/suffix remarks
  const startIdx = cleaned.indexOf('{');
  const endIdx = cleaned.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }
  return JSON.parse(cleaned);
}

async function callOpenRouter(systemPrompt: string, userPrompt: string) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview", // fast and reliable for text/json
        response_format: { type: "json_object" }, // ensure JSON responses
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });

    const data = await response.json();
    return cleanJsonResponse(data.choices[0].message.content);
  } catch (error) {
    console.error("OpenRouter API Error:", error);
    throw error;
  }
}

export const aiCommandService = {
  analyzeCannibalization: async (aircraftFleet: any[]) => {
    const sysPrompt = `You are a military maintenance logistics AI for the Swedish Air Force (Flygvapnet).
    Analyze the fleet of aircraft and components. Identify a "cannibalization" opportunity where exactly 1 grounded or low-value aircraft (the donor) can supply parts to repair 2-3 other degraded/maintenance aircraft (the recipients).
    Make realistic, plausible matching between component issues on recipients and healthy components on the donor aircraft. Donor and recipients could be of the same or compatible model types (e.g., JAS 39, HKP 16, TP 84).

    Output ONLY valid JSON in the exact format:
    {
      "donorAircraft": { "id": "aircraft-id", "designation": "designation", "reason": "Why this aircraft was chosen to be stripped" },
      "recipients": [
        { "id": "aircraft-id", "designation": "designation", "componentsNeeded": ["Component Name 1", ...], "reason": "Why this aircraft needs these parts" }
      ],
      "systemThinking": "A detailed paragraph showing the system's step-by-step logic and tactical reasoning.",
      "impactSummary": "A 1-sentence summary of how this improves fleet readiness.",
      "riskAssessment": "Risk level and justification."
    }`;
    const prompt = `Analyze this fleet data for cannibalization opportunities: ${JSON.stringify(aircraftFleet)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  suggestRelocation: async (baseName: string, contextMap: any[]) => {
    const sysPrompt = `You are a military tactical AI assistant for the Swedish Air Force (Flygvapnet). Suggest a new relocation coordinate for a Swedish Road Base (VäBAS) in a safe zone.
    When choosing a location, consider ALL of these factors:
    1. LOGISTICS ACCESS — proximity to supply depots or main bases for equipment and personnel transport
    2. ROAD QUALITY — the road must be wide enough (~17m for Gripen), straight for 800m+, and in good condition
    3. CIVILIAN IMPACT — avoid populated towns, residential areas, and sensitive "do-not-disturb" zones
    4. CONCEALMENT — prefer areas with natural forest/terrain cover for camouflage netting
    5. THREAT EXPOSURE — maintain safe distance from borders, coastlines, and known threat axes
    6. BASE DISPERSAL — optimal spacing from other friendly bases (30-80km ideal)
    Output ONLY JSON in format: 
    { 
      "location": "String mapping (e.g. 59°19'46N 18°04'07E, deep forest highway, etc)", 
      "x": number (a map coordinate X roughly between 150 and 300 representing geography west-east),
      "y": number (a map coordinate Y roughly between 50 and 420 representing geography north-south),
      "reason": "Short tactical reasoning covering the key factors considered" 
    }`;
    const prompt = `Suggest relocation for '${baseName}'. Current bases map context: ${JSON.stringify(contextMap)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  suggestResources: async (baseName: string, currentResources: any) => {
    const sysPrompt = `You are a military logistical AI. The user needs to assign optimal resources to a Road Base.
    Assess the current baseline resources and predict the optimal balance. Keep fuel > 60, aircraft 4-12, personnel 40-100 based on standard operations. 
    Output ONLY JSON in format: 
    { "aircraftCount": number, "personnelCount": number, "fuelLevel": number, "reason": "Short tactical reasoning for the chosen distribution" }`;
    const prompt = `Optimize resources for '${baseName}'. Current: ${JSON.stringify(currentResources)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  evaluateSchedule: async (baseName: string) => {
    const sysPrompt = `You are an AI planner. Determine the most optimal 12-hour operational window for a Road Base based on simulated weather, satellite cover, and risk.
    Output ONLY JSON in format: 
    { "scheduleStart": "ISO date string starting exactly 4 hours from now", "reason": "Short explanation of weather/risk factors" }`;
    const prompt = `Schedule next window for '${baseName}'. Current time: ${new Date().toISOString()}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  processNaturalLanguageCommand: async (command: string, basesList: any[]) => {
    const sysPrompt = `You are an integrated Natural Language tactical assistant.
    The user will give an order. You must interpret the order and output structured JSON data indicating what UI action to take.
    Valid actions: "relocate", "assign", "schedule", "create".
    Extract the intended base name or ID if possible. If you decide the action is valid, generate parameters for the form.
    Output ONLY JSON format: 
    {
      "intent": "relocate" | "assign" | "schedule" | "create" | "unknown",
      "targetBaseId": "match base id or null",
      "parameters": {
        "location": "...", (if relocate)
        "aircraftCount": num, "personnelCount": num, "fuelLevel": num (if assign)
      },
      "chatResponse": "Brief acknowledgement of order interpreted natively."
    }`;
    const prompt = `Order: "${command}". Available bases: ${JSON.stringify(basesList)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  analyzeCyberThreat: async (threat: any) => {
    const sysPrompt = `You are a Swedish military cybersecurity AI analyst (CERT-SE). 
    Analyze the incoming cyber threat report and provide a structured tactical assessment.
    Focus on military network defense, Swedish Armed Forces systems, and NATO cyber doctrine.
    Output ONLY JSON in format:
    {
      "threatActor": "Likely threat actor or APT group name (e.g. APT28, Sandworm, Unknown State Actor)",
      "confidence": "low" | "medium" | "high",
      "attackVector": "Brief explanation of attack method and entry point",
      "immediateActions": ["Action 1", "Action 2", "Action 3"],
      "countermeasure": "Primary recommended countermeasure",
      "estimatedImpact": "Brief assessment of potential damage if unmitigated",
      "iocSummary": "2-3 key Indicators of Compromise to watch for"
    }`;
    const prompt = `Analyze this cyber threat: ${JSON.stringify(threat)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  summarizeWarehouse: async (baseName: string, inventory: any[]) => {
    const sysPrompt = `You are a military logistics tactical AI briefing a Base Commander.
    Analyze the provided base warehouse inventory. Identify any critical shortages (under 20% capacity) or low stock (under 40% capacity) and create a highly concise tactical briefing.
    Output ONLY valid JSON in the exact format:
    {
      "overallStatus": "Nominal" | "Warning" | "Critical",
      "shortSummary": "A 2-3 sentence tactical summary of the inventory state. Be direct and concise.",
      "criticalAlerts": ["Alert 1 (e.g., 'JP-8 fuel is below 20% capacity')", "Alert 2", ...],
      "actionsRequired": ["Action 1 (e.g., 'Request immediate resupply of AMRAAMs')", "Action 2", ...]
    }
    If there are no critical alerts or actions required, return empty arrays for those fields.`;
    const prompt = `Analyze inventory for base: '${baseName}'. Inventory data: ${JSON.stringify(inventory)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  summarizeSchedule: async (baseName: string, schedule: any[]) => {
    const sysPrompt = `You are a military tactical AI briefing a Base Commander on the daily operations schedule.
    Analyze the provided schedule of events for the airbase. Identify tempo issues, bottlenecks (like overlapping maintenance and departures), or security vulnerabilities.
    Output ONLY valid JSON in the exact format:
    {
      "readinessState": "Optimal" | "Strained" | "Vulnerable",
      "commanderSummary": "A direct 2-3 sentence tactical summary of the day's tempo and potential issues.",
      "criticalAlerts": ["Alert 1 (e.g., 'Multiple departures during maintenance window')", "Alert 2", ...],
      "recommendedPostures": ["Posture 1 (e.g., 'Increase apron security during delivery at 14:00')", "Posture 2", ...]
    }
    If there are no critical alerts or specific postures needed, return empty arrays.`;
    const prompt = `Analyze schedule for base: '${baseName}'. Schedule data: ${JSON.stringify(schedule)}`;
    return callOpenRouter(sysPrompt, prompt);
  },

  assessSiteSuitability: async (locationName: string, coords: { x: number; y: number }, existingBases: any[]) => {
    const sysPrompt = `You are a military site-assessment AI for the Swedish Air Force (Flygvapnet) Road Base (VäBAS) programme.
You must evaluate a candidate road-base location and score it on 6 factors. Each factor is scored 0-100.
The 6 factors are:
1. "Road Width & Quality" — Is the road straight enough (800 m+), wide enough (~17 m for Gripen wingspan + margins), and in good condition?
2. "Logistics Access" — How easy is it to deliver fuel, ordnance, spare parts, and rotate personnel? Proximity to supply bases or rail/port.
3. "Civilian Disturbance" — How far is the site from towns, villages, hospitals, schools? Higher score = less disturbance.
4. "Concealment & Cover" — Does the surrounding terrain (forest, terrain features) support camouflage netting and reduce satellite/aerial visibility?
5. "Threat Exposure" — Distance from borders, coastline, and likely threat approach corridors. Higher score = safer.
6. "Base Dispersal" — Is the spacing relative to other friendly bases optimal (30-80 km ideal)? Too close = clustering risk, too far = logistic strain.

Compute an overall weighted score (average of all 6). Determine a verdict: SUITABLE (>=70), MARGINAL (40-69), UNSUITABLE (<40).

Output ONLY valid JSON in this exact format:
{
  "overallScore": number,
  "verdict": "SUITABLE" | "MARGINAL" | "UNSUITABLE",
  "factors": [
    { "name": "Road Width & Quality", "score": number, "detail": "1-sentence explanation" },
    { "name": "Logistics Access", "score": number, "detail": "1-sentence explanation" },
    { "name": "Civilian Disturbance", "score": number, "detail": "1-sentence explanation" },
    { "name": "Concealment & Cover", "score": number, "detail": "1-sentence explanation" },
    { "name": "Threat Exposure", "score": number, "detail": "1-sentence explanation" },
    { "name": "Base Dispersal", "score": number, "detail": "1-sentence explanation" }
  ],
  "recommendation": "1-2 sentence tactical recommendation for the commander"
}`;
    const prompt = `Assess site suitability for a new Road Base at location: "${locationName}" (map coordinates x=${coords.x}, y=${coords.y}). Existing bases in the network: ${JSON.stringify(existingBases.map(b => ({ name: b.name, location: b.location, level: b.level, x: b.coordinates?.x || b.coordX, y: b.coordinates?.y || b.coordY })))}`;
    return callOpenRouter(sysPrompt, prompt);
  }
};
