import React from 'react';
import { Check, Info } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export const TRL_REQUIREMENTS = [
  { stage: "Problem Identification", req: "Identify a clear market gap or societal problem." },
  { stage: "Ideation", req: "Conceptualize the solution and initial value prop." },
  { stage: "Prototype Development", req: "Build a basic proof of concept (TRL 3)." },
  { stage: "Testing", req: "Conduct successful prototype testing in a lab environment." },
  { stage: "IP Filing", req: "Submit IDF and initiate KIPI patent application." },
  { stage: "Ownership", req: "Secure patent rights and university ownership." },
  { stage: "Real Development", req: "Develop production-ready technical solution." },
  { stage: "Commercialization", req: "Requires Patent Granted AND an APPROVED deal (License/Startup/etc)." },
  { stage: "Impact Evaluation", req: "Measure societal impact and optimize solution." }
];

interface TRLStepperProps {
  currentLevel: number;
  onAdvance?: () => void;
  canAdvance: boolean;
}

export const TRLStepper: React.FC<TRLStepperProps> = ({ currentLevel, onAdvance, canAdvance }) => {

  return (
    <div className="w-full">
      {/* Visual Bar */}
      <div className="flex items-center justify-between mb-8 relative px-2">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 -z-0" />
        <div 
          className="absolute top-1/2 left-0 h-1 bg-primary transition-all duration-700 ease-in-out -translate-y-1/2 -z-0" 
          style={{ width: `${((currentLevel - 1) / 8) * 100}%` }}
        />

        {TRL_REQUIREMENTS.map((_, index) => {
          const level = index + 1;
          const isCompleted = level < currentLevel;
          const isCurrent = level === currentLevel;

          return (
            <div key={level} className="relative z-10">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 bg-white",
                isCompleted ? "bg-primary border-primary text-white" : 
                isCurrent ? "border-primary text-primary ring-4 ring-primary/10 shadow-md scale-110" : 
                "border-gray-200 text-gray-400"
              )}>
                {isCompleted ? <Check className="w-4 h-4" /> : <span className="text-[10px] font-black">{level}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Requirements Card */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-8">
        <div className="flex items-start">
          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-3 shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-1">
              Current Goal: {TRL_REQUIREMENTS[currentLevel - 1].stage}
            </h4>
            <p className="text-sm text-blue-700 leading-relaxed font-medium">
              {TRL_REQUIREMENTS[currentLevel - 1].req}
            </p>
          </div>
        </div>
      </div>

      {canAdvance && (
        <button 
          onClick={onAdvance}
          className="w-full py-4 bg-primary hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center"
        >
          Mark Stage as Complete
        </button>
      )}
    </div>
  );
};
