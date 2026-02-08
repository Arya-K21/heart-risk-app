import React, { useState } from 'react';
import Card from './components/Card';
import RiskMeter from './components/RiskMeter';

export default function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [formData, setFormData] = useState({
    age: 50,
    sex: 'male',
    chest_pain: '0', // 0: No, 1: Mild, 2: Moderate, 3: Severe
    rest_bp: '',
    max_hr: '',
    exercise_angina: '0', // 0: No, 1: Yes
    oldpeak: '0', // 0: None, 1: Mild, 2: Moderate, 3: Severe
    thalassemia: 'normal'
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const calculateRisk = () => {
    // Simple client-side heuristic for demo if API fails
    let score = 10;
    if (formData.age > 45) score += 15;
    if (formData.sex === 'male') score += 5;
    if (formData.chest_pain !== '0') score += 20;
    if (parseInt(formData.rest_bp || 120) > 130) score += 10;
    if (formData.exercise_angina === '1') score += 15;
    if (formData.oldpeak !== '0') score += 10;
    if (formData.thalassemia !== 'normal') score += 15;
    return Math.min(99, Math.max(1, score));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Simulate network delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));

      const payload = {
        ...formData,
        age: parseInt(formData.age),
        rest_bp: parseInt(formData.rest_bp || 120),
        max_hr: parseInt(formData.max_hr || 150),
        chest_pain: parseInt(formData.chest_pain),
        exercise_angina: parseInt(formData.exercise_angina),
        oldpeak: parseInt(formData.oldpeak)
      };

      const res = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      setResult(data);

    } catch (error) {
      console.log('Using local calculation fallback');
      const percentage = calculateRisk();
      let level = 'Low Risk';
      if (percentage > 30) level = 'Moderate Risk';
      if (percentage > 70) level = 'High Risk';

      setResult({
        risk_level: level,
        risk_percentage: percentage
      });
    } finally {
      setLoading(false);
      nextStep();
    }
  };

  const resetForm = () => {
    setStep(1);
    setResult(null);
    setFormData({
      age: 50,
      sex: 'male',
      chest_pain: '0',
      rest_bp: '',
      max_hr: '',
      exercise_angina: '0',
      oldpeak: '0',
      thalassemia: 'normal'
    });
  };

  const renderContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="text-center animate-enter">
            <div className="mb-4 text-6xl">🫀</div>
            <h1>Heart Health<br />Risk Assessment</h1>
            <p className="mt-4 mb-8">Answer a few simple questions to assess your heart risk level using our advanced AI prediction model.</p>
            <button className="btn-primary" onClick={nextStep}>Start Assessment</button>
          </div>
        );

      case 2:
        return (
          <div className="animate-enter">
            <h2>Basic Information</h2>
            <div className="flex-col mt-4">
              <div>
                <label className="block mb-2 font-medium">Age: {formData.age}</label>
                <input
                  type="range"
                  min="18"
                  max="90"
                  value={formData.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                />
              </div>

              <div className="mt-4">
                <label className="block mb-3 font-medium">Gender</label>
                <div className="flex-row" style={{ gap: '10px' }}>
                  {['Male', 'Female'].map((option) => (
                    <label
                      key={option}
                      className={`control-box ${formData.sex === option.toLowerCase() ? 'active' : ''}`}
                    >
                      <input
                        type="radio"
                        name="sex"
                        value={option.toLowerCase()}
                        checked={formData.sex === option.toLowerCase()}
                        onChange={(e) => handleChange('sex', e.target.value)}
                        className="visually-hidden"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex-row mt-8">
              <button className="btn-primary" onClick={nextStep}>Next</button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="animate-enter">
            <h2>Chest Pain Details</h2>
            <p className="mb-4">How would you describe your chest pain?</p>
            <div className="flex-col">
              {[
                { label: 'No pain', value: '0' },
                { label: 'Mild pain', value: '1' },
                { label: 'Moderate pain', value: '2' },
                { label: 'Severe pain', value: '3' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`option-card ${formData.chest_pain === opt.value ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="chest_pain"
                    value={opt.value}
                    checked={formData.chest_pain === opt.value}
                    onChange={(e) => handleChange('chest_pain', e.target.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div className="flex-row mt-6">
              <button className="btn-secondary" style={{ width: 'auto' }} onClick={prevStep}>Back</button>
              <button className="btn-primary" onClick={nextStep}>Next</button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="animate-enter">
            <h2>Vital Measurements</h2>
            <p className="mb-4 text-sm">Please enter your most recent measurements.</p>
            <div className="flex-col">
              <div>
                <label className="block mb-2 font-medium">Resting Blood Pressure</label>
                <input
                  type="number"
                  placeholder="120"
                  value={formData.rest_bp}
                  onChange={(e) => handleChange('rest_bp', e.target.value)}
                />
                <span className="text-xs text-muted block mt-1">Normal range: 90-120 mmHg</span>
              </div>
              <div>
                <label className="block mb-2 font-medium">Maximum Heart Rate</label>
                <input
                  type="number"
                  placeholder="150"
                  value={formData.max_hr}
                  onChange={(e) => handleChange('max_hr', e.target.value)}
                />
                <span className="text-xs text-muted block mt-1">Typical max: 220 - Age</span>
              </div>
            </div>
            <div className="flex-row mt-6">
              <button className="btn-secondary" style={{ width: 'auto' }} onClick={prevStep}>Back</button>
              <button className="btn-primary" onClick={nextStep}>Next</button>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="animate-enter">
            <h2>Exercise & Fatigue</h2>

            <div className="mb-6">
              <label className="block mb-3 font-medium">Do you experience chest pain during exercise?</label>
              <div className="flex-row">
                {['Yes', 'No'].map((opt) => {
                  const val = opt === 'Yes' ? '1' : '0';
                  return (
                    <label
                      key={opt}
                      className={`control-box ${formData.exercise_angina === val ? 'active' : ''}`}
                    >
                      <input
                        type="radio"
                        name="angina"
                        value={val}
                        checked={formData.exercise_angina === val}
                        onChange={(e) => handleChange('exercise_angina', e.target.value)}
                        className="visually-hidden"
                      />
                      {opt}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <label className="block mb-3 font-medium">Post-exercise discomfort intensity?</label>
              <div className="grid-2">
                {['None', 'Mild', 'Moderate', 'Severe'].map((label, idx) => (
                  <label
                    key={label}
                    className={`option-card compact ${formData.oldpeak === String(idx) ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="oldpeak"
                      value={String(idx)}
                      checked={formData.oldpeak === String(idx)}
                      onChange={(e) => handleChange('oldpeak', e.target.value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex-row mt-6">
              <button className="btn-secondary" style={{ width: 'auto' }} onClick={prevStep}>Back</button>
              <button className="btn-primary" onClick={nextStep}>Next</button>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="animate-enter">
            <h2>Blood Condition</h2>
            <p className="mb-4">Thalassemia condition</p>
            <div className="flex-col">
              {['Normal', 'Fixed defect', 'Reversible defect'].map((opt) => (
                <label
                  key={opt}
                  className={`option-card ${formData.thalassemia === opt.toLowerCase() ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="thalassemia"
                    value={opt.toLowerCase()}
                    checked={formData.thalassemia === opt.toLowerCase()}
                    onChange={(e) => handleChange('thalassemia', e.target.value)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            <div className="flex-row mt-6">
              <button className="btn-secondary" style={{ width: 'auto' }} onClick={prevStep}>Back</button>
              <button className="btn-primary" onClick={handleSubmit}>
                {loading ? 'Analyzing...' : 'Check Risk'}
              </button>
            </div>
          </div>
        );

      case 7:
        if (!result) return null;
        const colorClass = result.risk_percentage < 30 ? 'text-green' : result.risk_percentage < 70 ? 'text-yellow' : 'text-red';
        const explanation = result.risk_percentage < 30
          ? "Great news! Your heart health indicators appear normal. Keep up the good work with regular exercise and a balanced diet."
          : result.risk_percentage < 70
            ? "You have a moderate risk profile. It is checking in with a doctor for a routine checkup and monitoring your blood pressure."
            : "Your results indicate a high risk factor. We strongly recommend consulting a cardiologist immediately for a professional evaluation.";

        return (
          <div className="animate-enter text-center">
            <h2 className="mb-6">Assessment Result</h2>
            <RiskMeter percentage={result.risk_percentage} />
            <h3 className={`text-xl font-bold mb-2 ${colorClass}`} style={{
              color: result.risk_percentage < 30 ? 'var(--risk-low)' :
                result.risk_percentage < 70 ? 'var(--risk-moderate)' : 'var(--risk-high)'
            }}>
              {result.risk_level}
            </h3>
            <p className="mb-8">{explanation}</p>

            <div className="flex-col gap-3">
              <button className="btn-primary" onClick={resetForm}>Recheck</button>
              <button className="btn-secondary" style={{ border: 'none' }} onClick={() => window.location.reload()}>Exit</button>
            </div>
            <p className="mt-8 text-xs text-muted">
              Disclaimer: This tool is for educational purposes only and is not a medical diagnosis.
              Always consult a professional.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card progress={step > 1 && step < 7 ? ((step - 1) / 6) * 100 : 0}>
      {renderContent()}
    </Card>
  );
}
