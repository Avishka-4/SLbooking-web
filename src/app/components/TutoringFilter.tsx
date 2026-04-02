import { useState } from 'react';
import { GraduationCap, X } from 'lucide-react';

interface TutoringFilterProps {
  onFilterChange: (filters: TutoringFilters) => void;
}

export interface TutoringFilters {
  level: string;
  subject: string;
  medium: string;
}

const levels = [
  {
    id: 'ol',
    label: 'O/L',
    subjects: ['Mathematics', 'Science', 'Sinhala', 'English', 'ICT', 'Other'],
  },
  {
    id: 'al',
    label: 'A/L',
    subjects: ['Mathematics', 'Biology', 'Commerce', 'Arts'],
  },
  {
    id: 'professional',
    label: 'Professional Courses',
    subjects: ['Spoken English', 'Law', 'Japanese', 'Programming', 'Other'],
  },
];

const mediums = [
  { id: 'online', label: 'Online' },
  { id: 'physical', label: 'Physical' },
  { id: 'hybrid', label: 'Hybrid' },
];

export function TutoringFilter({ onFilterChange }: TutoringFilterProps) {
  const [level, setLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [medium, setMedium] = useState('');

  const updateFilters = (updates: Partial<TutoringFilters>) => {
    const newFilters = {
      level,
      subject,
      medium,
      ...updates,
    };
    
    setLevel(newFilters.level);
    setSubject(newFilters.subject);
    setMedium(newFilters.medium);
    
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    updateFilters({ level: '', subject: '', medium: '' });
  };

  const currentLevel = levels.find((l) => l.id === level);

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Filter Classes
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs text-primary hover:text-accent transition-colors flex items-center gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* Level Selection */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Education Level</label>
        <div className="space-y-2">
          {levels.map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => {
                updateFilters({ level: level === lvl.id ? '' : lvl.id, subject: '' });
              }}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
                level === lvl.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subject Selection */}
      {level && currentLevel && (
        <div>
          <label className="block text-sm font-semibold text-foreground mb-3">Subject</label>
          <div className="space-y-2">
            {currentLevel.subjects.map((subj) => (
              <button
                key={subj}
                onClick={() => updateFilters({ subject: subject === subj ? '' : subj })}
                className={`w-full px-4 py-2.5 rounded-xl text-left text-sm transition-all ${
                  subject === subj
                    ? 'bg-primary/10 text-primary border-2 border-primary font-semibold'
                    : 'bg-gray-50 text-foreground hover:bg-primary/5 border border-gray-200'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Medium Selection */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Class Type</label>
        <div className="grid grid-cols-3 gap-2">
          {mediums.map((med) => (
            <button
              key={med.id}
              onClick={() => updateFilters({ medium: medium === med.id ? '' : med.id })}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                medium === med.id
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-gray-50 text-foreground hover:bg-primary/10 hover:text-primary border border-gray-200'
              }`}
            >
              {med.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
