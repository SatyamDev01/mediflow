// Knowledge base for fallback mode (when API is unavailable)
const knowledgeBase = {
  medications: {
    'aspirin': 'Aspirin is a pain reliever and blood thinner. Take as directed by your doctor.',
    'metformin': 'Metformin is used to treat type 2 diabetes. Take with meals.',
    'lisinopril': 'Lisinopril is used for high blood pressure and heart conditions.',
    'paracetamol': 'Paracetamol (acetaminophen) is a pain reliever and fever reducer. Do not exceed recommended dose.'
  },
  symptoms: {
    'chest pain': 'Chest pain should be evaluated by a doctor promptly. In case of severe chest pain, shortness of breath, or dizziness, seek emergency care immediately.',
    'shortness of breath': 'Shortness of breath can have many causes. Consult with your healthcare provider for proper evaluation.',
    'dizziness': 'Dizziness can be related to blood pressure, inner ear issues, or other conditions. See your doctor if it persists.'
  },
  specialists: {
    'cardiac': 'Cardiologist - specializes in heart and cardiovascular diseases',
    'lung': 'Pulmonologist - specializes in respiratory/lung diseases',
    'neuro': 'Neurologist - specializes in nervous system and brain',
    'endo': 'Endocrinologist - specializes in hormones and metabolism (diabetes, thyroid)',
    'ortho': 'Orthopedist - specializes in bones and joints'
  }
};

// Check if we have a valid API key
function hasValidApiKey() {
  return process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim().length > 0;
}

// OpenRouter API call
async function callOpenRouter(question, patientData) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error('OPENROUTER_API_KEY environment variable is not set or is empty');
  }

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct:free",
        messages: [
          {
            role: "system",
            content: `
You are MediFlow, an AI healthcare navigation assistant.

Rules:
- Never diagnose diseases.
- Never prescribe medicines.
- Explain reports simply.
- Suggest specialists and departments.
- Warn about duplicate medicines.
- Clearly state that suggestions are not medical advice.
            `,
          },
          {
            role: "user",
            content: `
Patient data:
${JSON.stringify(patientData, null, 2)}

Question:
${question}
            `,
          },
        ],
      }),
    }
  );

  const data = await response.json();

  console.log("OPENROUTER RESPONSE:", data);

  if (data.error) {
    throw new Error(data.error.message || 'OpenRouter API error');
  }

  if (!data.choices || !data.choices.length) {
    throw new Error("OpenRouter returned no choices");
  }

  return data.choices[0].message.content;
}

// Fallback rule-based response
function getFallbackResponse(question) {
  const lowerQuestion = question.toLowerCase();
  
  // Check for medication questions
  for (const [med, info] of Object.entries(knowledgeBase.medications)) {
    if (lowerQuestion.includes(med)) {
      return info;
    }
  }
  
  // Check for symptom questions
  for (const [symptom, info] of Object.entries(knowledgeBase.symptoms)) {
    if (lowerQuestion.includes(symptom)) {
      return info;
    }
  }
  
  // Check for specialist questions
  if (lowerQuestion.includes('specialist') || lowerQuestion.includes('department') || lowerQuestion.includes('doctor')) {
    return 'Common specialists you might need: Cardiologist (heart), Endocrinologist (diabetes/hormones), Neurologist (nervous system), Pulmonologist (lungs), Orthopedist (bones/joints). Please consult your primary care doctor for a referral.';
  }
  
  // Check for appointment questions
  if (lowerQuestion.includes('appointment') || lowerQuestion.includes('follow-up')) {
    return 'Please check your patient portal or contact your healthcare provider for appointment information. You can also view your scheduled appointments in the MediFlow dashboard.';
  }
  
  // Generic fallback
  return 'I\'m currently in basic mode and may not have complete information about your specific question. For medical advice, please consult your healthcare provider. Is there anything else I can help you with regarding your medications, symptoms, or healthcare navigation?';
}

export async function askMediFlow(question, patientData) {
  console.log('[askMediFlow] Called with question:', question);
  console.log('[askMediFlow] API key available:', hasValidApiKey());
  
  // Try to use the API if available
  if (hasValidApiKey()) {
    try {
      console.log('[askMediFlow] Using OpenRouter API');
      const result = await callOpenRouter(question, patientData);
      return result;
    } catch (error) {
      console.error('[askMediFlow] OpenRouter API failed:', error.message);
      console.log('[askMediFlow] Falling back to basic mode');
      // Fall through to fallback
    }
  } else {
    console.log('[askMediFlow] No API key configured, using basic mode');
  }
  
  // Use fallback mode
  const fallbackResponse = getFallbackResponse(question);
  
  // Add a notice that we're in fallback mode
  return `[Basic Mode - AI Unavailable] ${fallbackResponse}`;
}
