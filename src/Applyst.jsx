import React, { useState, useEffect, useRef, Component } from "react";

/* ─── ERROR BOUNDARY ─────────────────────────────────────────── */
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ fontFamily:"monospace", padding:32, background:"#fff", color:"#c00", minHeight:"100vh" }}>
          <h2 style={{ marginBottom:16 }}>⚠️ Applyst render error</h2>
          <pre style={{ whiteSpace:"pre-wrap", fontSize:13, background:"#fef2f2", padding:16, borderRadius:8, border:"1px solid #fca5a5" }}>
            {this.state.error.toString()}
            {"\n\n"}
            {this.state.error.stack}
          </pre>
          <p style={{ marginTop:16, fontSize:13, color:"#666" }}>Screenshot this and share it so we can fix the exact bug.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ─── SCHOOL DATA ───────────────────────────────────────────── */
const SCHOOLS = [
  // DATA SOURCES: avgGPA + avgMCAT verified from Shemmassian Academic Consulting (Feb 2026)
  // and MedEdits (Dec 2025), both sourced from school websites + AAMC published class profiles.
  // gpa10/gpa90/mcat10/mcat90: statistically modeled (normal approx, tier-calibrated SD).
  // gpaCutoff/mcatCutoff/sciGPACutoff: estimated pre-screen floors (not publicly published).

  // ── TOP MD ELITE ────────────────────────────────────────────────
  { name:'Harvard Medical School',                                state:'MA', type:'MD', fee:105 , avgGPA:3.9, avgMCAT:519, gpa10:3.8, gpa90:4.0, mcat10:515, mcat90:523, gpaCutoff:3.76, mcatCutoff:513, sciGPACutoff:3.71, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , missionFit:'research', selectivityPenalty:22 },
  { name:'Johns Hopkins School of Medicine',                      state:'MD', type:'MD', fee:100 , avgGPA:3.95, avgMCAT:522, gpa10:3.85, gpa90:4.0, mcat10:518, mcat90:526, gpaCutoff:3.81, mcatCutoff:516, sciGPACutoff:3.76, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', carsFloor:129       , missionFit:'research', selectivityPenalty:22 },
  { name:'Stanford School of Medicine',                           state:'CA', type:'MD', fee:95  , avgGPA:3.89, avgMCAT:519, gpa10:3.79, gpa90:3.99, mcat10:515, mcat90:523, gpaCutoff:3.75, mcatCutoff:513, sciGPACutoff:3.7, residentStrength:'none'      , research:'high'  , serviceWeight:'low'   , ecWeight:'high'  , missionFit:'research,global_health', selectivityPenalty:22 },
  { name:'UCSF School of Medicine',                               state:'CA', type:'MD', fee:80  , avgGPA:3.87, avgMCAT:517, gpa10:3.77, gpa90:3.97, mcat10:513, mcat90:521, gpaCutoff:3.73, mcatCutoff:511, sciGPACutoff:3.68, residentStrength:'exclusive' , research:'high'  , serviceWeight:'high'  , ecWeight:'medium', missionFit:'research,underserved', selectivityPenalty:20 },
  { name:'Washington University in St. Louis SOM',                state:'MO', type:'MD', fee:90  , avgGPA:3.91, avgMCAT:521, gpa10:3.81, gpa90:4.0, mcat10:517, mcat90:525, gpaCutoff:3.77, mcatCutoff:515, sciGPACutoff:3.72, residentStrength:'none'      , research:'high'  , serviceWeight:'low'   , ecWeight:'medium', missionFit:'research', selectivityPenalty:22 },
  { name:'Duke University School of Medicine',                    state:'NC', type:'MD', fee:85  , avgGPA:3.9, avgMCAT:519, gpa10:3.8, gpa90:4.0, mcat10:515, mcat90:523, gpaCutoff:3.76, mcatCutoff:513, sciGPACutoff:3.71, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , missionFit:'research', selectivityPenalty:20 },
  { name:'Columbia Vagelos College of P&S',                       state:'NY', type:'MD', fee:100 , avgGPA:3.93, avgMCAT:521, gpa10:3.83, gpa90:4.0, mcat10:517, mcat90:525, gpaCutoff:3.79, mcatCutoff:515, sciGPACutoff:3.74, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , carsFloor:128       , missionFit:'research', selectivityPenalty:22 },
  { name:'Yale School of Medicine',                               state:'CT', type:'MD', fee:100 , avgGPA:3.92, avgMCAT:522, gpa10:3.82, gpa90:4.0, mcat10:518, mcat90:526, gpaCutoff:3.78, mcatCutoff:516, sciGPACutoff:3.73, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , carsFloor:128       , missionFit:'research', selectivityPenalty:22 },
  { name:'University of Pennsylvania Perelman SOM',               state:'PA', type:'MD', fee:90  , avgGPA:3.92, avgMCAT:522, gpa10:3.82, gpa90:4.0, mcat10:518, mcat90:526, gpaCutoff:3.78, mcatCutoff:516, sciGPACutoff:3.73, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:22 },
  { name:'Mayo Clinic Alix School of Medicine',                   state:'MN', type:'MD', fee:85  , avgGPA:3.92, avgMCAT:520, gpa10:3.82, gpa90:4.0, mcat10:516, mcat90:524, gpaCutoff:3.78, mcatCutoff:514, sciGPACutoff:3.73, residentStrength:'none'      , research:'high'  , serviceWeight:'high'  , ecWeight:'high'  , carsFloor:128       , missionFit:'research', selectivityPenalty:20 },
  { name:'University of Chicago Pritzker SOM',                    state:'IL', type:'MD', fee:90  , avgGPA:3.91, avgMCAT:521, gpa10:3.81, gpa90:4.0, mcat10:517, mcat90:525, gpaCutoff:3.77, mcatCutoff:515, sciGPACutoff:3.72, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , carsFloor:128       , missionFit:'research', selectivityPenalty:20 },
  { name:'Northwestern Feinberg School of Medicine',              state:'IL', type:'MD', fee:95  , avgGPA:3.91, avgMCAT:520, gpa10:3.81, gpa90:4.0, mcat10:516, mcat90:524, gpaCutoff:3.77, mcatCutoff:514, sciGPACutoff:3.72, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , carsFloor:129       , missionFit:'research', selectivityPenalty:20 },
  { name:'Cornell Weill Medical College',                         state:'NY', type:'MD', fee:105 , avgGPA:3.88, avgMCAT:521, gpa10:3.78, gpa90:3.98, mcat10:517, mcat90:525, gpaCutoff:3.74, mcatCutoff:515, sciGPACutoff:3.69, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:22 },
  { name:'Vanderbilt University School of Medicine',              state:'TN', type:'MD', fee:95  , avgGPA:3.89, avgMCAT:519, gpa10:3.79, gpa90:3.99, mcat10:515, mcat90:523, gpaCutoff:3.75, mcatCutoff:513, sciGPACutoff:3.7, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , missionFit:'research,underserved', selectivityPenalty:18 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of Pittsburgh School of Medicine',           state:'PA', type:'MD', fee:80  , avgGPA:3.83, avgMCAT:518, gpa10:3.7, gpa90:3.96, mcat10:513, mcat90:523, gpaCutoff:3.66, mcatCutoff:511, sciGPACutoff:3.61, residentStrength:'mild'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:16 },
  { name:'Icahn School of Medicine at Mount Sinai',               state:'NY', type:'MD', fee:110 , avgGPA:3.81, avgMCAT:519, gpa10:3.68, gpa90:3.94, mcat10:514, mcat90:524, gpaCutoff:3.64, mcatCutoff:512, sciGPACutoff:3.59, residentStrength:'none'      , research:'high'  , serviceWeight:'high'  , ecWeight:'high'  , missionFit:'research,underserved', selectivityPenalty:18 },
  // ── TOP MD ELITE ────────────────────────────────────────────────
  { name:'NYU Grossman School of Medicine',                       state:'NY', type:'MD', fee:0   , avgGPA:3.92, avgMCAT:522, gpa10:3.82, gpa90:4.0, mcat10:518, mcat90:526, gpaCutoff:3.78, mcatCutoff:516, sciGPACutoff:3.73, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'high'  , carsFloor:129       , missionFit:'research,underserved', selectivityPenalty:22 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'Dartmouth Geisel School of Medicine',                   state:'NH', type:'MD', fee:90  , avgGPA:3.77, avgMCAT:516, gpa10:3.64, gpa90:3.9, mcat10:511, mcat90:521, gpaCutoff:3.6, mcatCutoff:509, sciGPACutoff:3.55, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'high'  , missionFit:'primary_care,rural,global_health', selectivityPenalty:14 },
  { name:'Brown Alpert Medical School',                           state:'RI', type:'MD', fee:95  , avgGPA:3.83, avgMCAT:516, gpa10:3.7, gpa90:3.96, mcat10:511, mcat90:521, gpaCutoff:3.66, mcatCutoff:509, sciGPACutoff:3.61, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'high'  , missionFit:'primary_care,global_health', selectivityPenalty:14 },
  { name:'Emory University School of Medicine',                   state:'GA', type:'MD', fee:95  , avgGPA:3.7, avgMCAT:514, gpa10:3.57, gpa90:3.83, mcat10:509, mcat90:519, gpaCutoff:3.53, mcatCutoff:507, sciGPACutoff:3.48, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'medium', missionFit:'research,global_health', selectivityPenalty:14 },
  { name:'University of Michigan Medical School',                 state:'MI', type:'MD', fee:75  , avgGPA:3.8, avgMCAT:514, gpa10:3.67, gpa90:3.93, mcat10:509, mcat90:519, gpaCutoff:3.63, mcatCutoff:507, sciGPACutoff:3.58, residentStrength:'strong'    , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:14 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'University of Washington School of Medicine',           state:'WA', type:'MD', fee:80  , avgGPA:3.76, avgMCAT:512, gpa10:3.62, gpa90:3.9, mcat10:506, mcat90:518, gpaCutoff:3.58, mcatCutoff:504, sciGPACutoff:3.53, residentStrength:'exclusive' , research:'high'  , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,global_health', selectivityPenalty:12 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'Tufts University School of Medicine',                   state:'MA', type:'MD', fee:105 , avgGPA:3.74, avgMCAT:517, gpa10:3.61, gpa90:3.87, mcat10:512, mcat90:522, gpaCutoff:3.57, mcatCutoff:510, sciGPACutoff:3.52, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', carsFloor:127       , missionFit:'primary_care,research', selectivityPenalty:10 , yieldSensitive:true },
  { name:'Boston University Chobanian & Avedisian SOM',           state:'MA', type:'MD', fee:95  , avgGPA:3.72, avgMCAT:517, gpa10:3.59, gpa90:3.85, mcat10:512, mcat90:522, gpaCutoff:3.55, mcatCutoff:510, sciGPACutoff:3.5, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', carsFloor:126       , missionFit:'underserved,research', selectivityPenalty:10 , yieldSensitive:true },
  { name:'Case Western Reserve School of Medicine',               state:'OH', type:'MD', fee:95  , avgGPA:3.78, avgMCAT:518, gpa10:3.65, gpa90:3.91, mcat10:513, mcat90:523, gpaCutoff:3.61, mcatCutoff:511, sciGPACutoff:3.56, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', carsFloor:127       , missionFit:'research,global_health', selectivityPenalty:12 },
  { name:'University of Rochester School of Medicine',            state:'NY', type:'MD', fee:95  , avgGPA:3.73, avgMCAT:514, gpa10:3.6, gpa90:3.86, mcat10:509, mcat90:519, gpaCutoff:3.56, mcatCutoff:507, sciGPACutoff:3.51, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'high'  , carsFloor:126       , missionFit:'primary_care,research', selectivityPenalty:10 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Tulane University School of Medicine',                  state:'LA', type:'MD', fee:95  , avgGPA:3.61, avgMCAT:509, gpa10:3.47, gpa90:3.75, mcat10:503, mcat90:515, gpaCutoff:3.43, mcatCutoff:501, sciGPACutoff:3.38, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'medium', missionFit:'global_health,underserved', selectivityPenalty:8 , yieldSensitive:true },
  { name:'Georgetown University School of Medicine',              state:'DC', type:'MD', fee:100 , avgGPA:3.63, avgMCAT:512, gpa10:3.49, gpa90:3.77, mcat10:506, mcat90:518, gpaCutoff:3.45, mcatCutoff:504, sciGPACutoff:3.4, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'high'  , carsFloor:126       , missionFit:'underserved,global_health', selectivityPenalty:10 , yieldSensitive:true },
  { name:'Thomas Jefferson Sidney Kimmel SOM',                    state:'PA', type:'MD', fee:90  , avgGPA:3.69, avgMCAT:512, gpa10:3.55, gpa90:3.83, mcat10:506, mcat90:518, gpaCutoff:3.51, mcatCutoff:504, sciGPACutoff:3.46, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:8 , yieldSensitive:true },
  { name:'Temple University Lewis Katz SOM',                      state:'PA', type:'MD', fee:70  , avgGPA:3.57, avgMCAT:510, gpa10:3.43, gpa90:3.71, mcat10:504, mcat90:516, gpaCutoff:3.39, mcatCutoff:502, sciGPACutoff:3.34, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:5 , yieldSensitive:true },
  { name:'Drexel University COM',                                 state:'PA', type:'MD', fee:85  , avgGPA:3.57, avgMCAT:511, gpa10:3.43, gpa90:3.71, mcat10:505, mcat90:517, gpaCutoff:3.39, mcatCutoff:503, sciGPACutoff:3.34, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:5 , yieldSensitive:true },
  { name:'George Washington University SMHS',                     state:'DC', type:'MD', fee:100 , avgGPA:3.7, avgMCAT:512, gpa10:3.56, gpa90:3.84, mcat10:506, mcat90:518, gpaCutoff:3.52, mcatCutoff:504, sciGPACutoff:3.47, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:8 , yieldSensitive:true },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of Miami Miller SOM',                        state:'FL', type:'MD', fee:80  , avgGPA:3.83, avgMCAT:515, gpa10:3.7, gpa90:3.96, mcat10:510, mcat90:520, gpaCutoff:3.66, mcatCutoff:508, sciGPACutoff:3.61, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'research,global_health', selectivityPenalty:10 },
  { name:'University of Southern California Keck SOM',            state:'CA', type:'MD', fee:95  , avgGPA:3.85, avgMCAT:517, gpa10:3.72, gpa90:3.98, mcat10:512, mcat90:522, gpaCutoff:3.68, mcatCutoff:510, sciGPACutoff:3.63, residentStrength:'mild'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'research,underserved', selectivityPenalty:10 },
  { name:'University of California San Diego SOM',                state:'CA', type:'MD', fee:80  , avgGPA:3.81, avgMCAT:514, gpa10:3.68, gpa90:3.94, mcat10:509, mcat90:519, gpaCutoff:3.64, mcatCutoff:507, sciGPACutoff:3.59, residentStrength:'exclusive' , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:14 },
  { name:'University of California Los Angeles Geffen',           state:'CA', type:'MD', fee:80  , avgGPA:3.81, avgMCAT:516, gpa10:3.68, gpa90:3.94, mcat10:511, mcat90:521, gpaCutoff:3.64, mcatCutoff:509, sciGPACutoff:3.59, residentStrength:'exclusive' , research:'high'  , serviceWeight:'high'  , ecWeight:'medium', missionFit:'research,underserved', selectivityPenalty:16 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'University of California Davis SOM',                    state:'CA', type:'MD', fee:80  , avgGPA:3.58, avgMCAT:509, gpa10:3.44, gpa90:3.72, mcat10:503, mcat90:515, gpaCutoff:3.4, mcatCutoff:501, sciGPACutoff:3.35, residentStrength:'exclusive' , research:'medium', serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:8 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of California Irvine SOM',                   state:'CA', type:'MD', fee:80  , avgGPA:3.89, avgMCAT:516, gpa10:3.76, gpa90:4.0, mcat10:511, mcat90:521, gpaCutoff:3.72, mcatCutoff:509, sciGPACutoff:3.67, residentStrength:'exclusive' , research:'medium', serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:8 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Virginia Commonwealth University SOM',                  state:'VA', type:'MD', fee:70  , avgGPA:3.59, avgMCAT:511, gpa10:3.45, gpa90:3.73, mcat10:505, mcat90:517, gpaCutoff:3.41, mcatCutoff:503, sciGPACutoff:3.36, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:5 },
  { name:'University of North Carolina SOM',                      state:'NC', type:'MD', fee:75  , avgGPA:3.68, avgMCAT:511, gpa10:3.54, gpa90:3.82, mcat10:505, mcat90:517, gpaCutoff:3.5, mcatCutoff:503, sciGPACutoff:3.45, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:8 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of Virginia SOM',                            state:'VA', type:'MD', fee:80  , avgGPA:3.8, avgMCAT:517, gpa10:3.67, gpa90:3.93, mcat10:512, mcat90:522, gpaCutoff:3.63, mcatCutoff:510, sciGPACutoff:3.58, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'research,primary_care', selectivityPenalty:10 },
  { name:'Wake Forest University SOM',                            state:'NC', type:'MD', fee:85  , avgGPA:3.75, avgMCAT:514, gpa10:3.62, gpa90:3.88, mcat10:509, mcat90:519, gpaCutoff:3.58, mcatCutoff:507, sciGPACutoff:3.53, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:8 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Ohio State University COM',                             state:'OH', type:'MD', fee:60  , avgGPA:3.8, avgMCAT:514, gpa10:3.66, gpa90:3.94, mcat10:508, mcat90:520, gpaCutoff:3.62, mcatCutoff:506, sciGPACutoff:3.57, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:6 },
  { name:'University of Cincinnati COM',                          state:'OH', type:'MD', fee:60  , avgGPA:3.7, avgMCAT:511, gpa10:3.56, gpa90:3.84, mcat10:505, mcat90:517, gpaCutoff:3.52, mcatCutoff:503, sciGPACutoff:3.47, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:5 },
  { name:'Indiana University School of Medicine',                 state:'IN', type:'MD', fee:55  , avgGPA:3.82, avgMCAT:512, gpa10:3.68, gpa90:3.96, mcat10:506, mcat90:518, gpaCutoff:3.64, mcatCutoff:504, sciGPACutoff:3.59, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,global_health', selectivityPenalty:4 },
  { name:'University of Illinois COM',                            state:'IL', type:'MD', fee:60  , avgGPA:3.72, avgMCAT:511, gpa10:3.58, gpa90:3.86, mcat10:505, mcat90:517, gpaCutoff:3.54, mcatCutoff:503, sciGPACutoff:3.49, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:5 },
  { name:'Loyola University Chicago Stritch SOM',                 state:'IL', type:'MD', fee:85  , avgGPA:3.7, avgMCAT:510, gpa10:3.56, gpa90:3.84, mcat10:504, mcat90:516, gpaCutoff:3.52, mcatCutoff:502, sciGPACutoff:3.47, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:6 , yieldSensitive:true },
  { name:'Rush Medical College',                                  state:'IL', type:'MD', fee:85  , avgGPA:3.65, avgMCAT:511, gpa10:3.51, gpa90:3.79, mcat10:505, mcat90:517, gpaCutoff:3.47, mcatCutoff:503, sciGPACutoff:3.42, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:6 , yieldSensitive:true },
  { name:'Medical College of Wisconsin',                          state:'WI', type:'MD', fee:75  , avgGPA:3.5, avgMCAT:511, gpa10:3.36, gpa90:3.64, mcat10:505, mcat90:517, gpaCutoff:3.32, mcatCutoff:503, sciGPACutoff:3.27, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:8 , yieldSensitive:true },
  { name:'University of Wisconsin SOM',                           state:'WI', type:'MD', fee:60  , avgGPA:3.69, avgMCAT:511, gpa10:3.55, gpa90:3.83, mcat10:505, mcat90:517, gpaCutoff:3.51, mcatCutoff:503, sciGPACutoff:3.46, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:5 },
  { name:'University of Minnesota Medical School',                state:'MN', type:'MD', fee:75  , avgGPA:3.72, avgMCAT:512, gpa10:3.58, gpa90:3.86, mcat10:506, mcat90:518, gpaCutoff:3.54, mcatCutoff:504, sciGPACutoff:3.49, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,global_health', selectivityPenalty:6 },
  { name:'University of Iowa Carver COM',                         state:'IA', type:'MD', fee:55  , avgGPA:3.81, avgMCAT:515, gpa10:3.67, gpa90:3.95, mcat10:509, mcat90:521, gpaCutoff:3.63, mcatCutoff:507, sciGPACutoff:3.58, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:4 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'University of Missouri SOM',                            state:'MO', type:'MD', fee:55  , avgGPA:3.72, avgMCAT:509, gpa10:3.57, gpa90:3.87, mcat10:503, mcat90:515, gpaCutoff:3.53, mcatCutoff:501, sciGPACutoff:3.48, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:3 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Saint Louis University SOM',                            state:'MO', type:'MD', fee:80  , avgGPA:3.77, avgMCAT:512, gpa10:3.63, gpa90:3.91, mcat10:506, mcat90:518, gpaCutoff:3.59, mcatCutoff:504, sciGPACutoff:3.54, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,research', selectivityPenalty:5 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'University of Kansas SOM',                              state:'KS', type:'MD', fee:55  , avgGPA:3.84, avgMCAT:509, gpa10:3.69, gpa90:3.99, mcat10:503, mcat90:515, gpaCutoff:3.65, mcatCutoff:501, sciGPACutoff:3.6, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:3 },
  { name:'University of Nebraska COM',                            state:'NE', type:'MD', fee:55  , avgGPA:3.78, avgMCAT:509, gpa10:3.63, gpa90:3.93, mcat10:503, mcat90:515, gpaCutoff:3.59, mcatCutoff:501, sciGPACutoff:3.54, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:3 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'University of Colorado SOM',                            state:'CO', type:'MD', fee:75  , avgGPA:3.7, avgMCAT:517, gpa10:3.56, gpa90:3.84, mcat10:511, mcat90:523, gpaCutoff:3.52, mcatCutoff:509, sciGPACutoff:3.47, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,global_health', selectivityPenalty:8 },
  { name:'University of Utah SOM',                                state:'UT', type:'MD', fee:65  , avgGPA:3.75, avgMCAT:513, gpa10:3.61, gpa90:3.89, mcat10:507, mcat90:519, gpaCutoff:3.57, mcatCutoff:505, sciGPACutoff:3.52, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:5 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'University of Arizona COM – Tucson',                    state:'AZ', type:'MD', fee:65  , avgGPA:3.74, avgMCAT:508, gpa10:3.59, gpa90:3.89, mcat10:502, mcat90:514, gpaCutoff:3.55, mcatCutoff:500, sciGPACutoff:3.5, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:4 },
  { name:'University of New Mexico SOM',                          state:'NM', type:'MD', fee:50  , avgGPA:3.6, avgMCAT:507, gpa10:3.45, gpa90:3.75, mcat10:501, mcat90:513, gpaCutoff:3.41, mcatCutoff:499, sciGPACutoff:3.36, residentStrength:'exclusive' , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,underserved,rural', selectivityPenalty:3 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of Texas Southwestern',                      state:'TX', type:'MD', fee:55  , avgGPA:3.88, avgMCAT:518, gpa10:3.75, gpa90:4.0, mcat10:513, mcat90:523, gpaCutoff:3.71, mcatCutoff:511, sciGPACutoff:3.66, residentStrength:'exclusive' , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:14 },
  { name:'Baylor College of Medicine',                            state:'TX', type:'MD', fee:0   , avgGPA:3.92, avgMCAT:518, gpa10:3.79, gpa90:4.0, mcat10:513, mcat90:523, gpaCutoff:3.75, mcatCutoff:511, sciGPACutoff:3.7, residentStrength:'none'      , research:'high'  , serviceWeight:'medium', ecWeight:'medium', missionFit:'research,underserved', selectivityPenalty:18 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'University of Texas McGovern',                          state:'TX', type:'MD', fee:55  , avgGPA:3.8, avgMCAT:513, gpa10:3.66, gpa90:3.94, mcat10:507, mcat90:519, gpaCutoff:3.62, mcatCutoff:505, sciGPACutoff:3.57, residentStrength:'exclusive' , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:8 },
  { name:'University of Texas San Antonio',                       state:'TX', type:'MD', fee:55  , avgGPA:3.72, avgMCAT:511, gpa10:3.58, gpa90:3.86, mcat10:505, mcat90:517, gpaCutoff:3.54, mcatCutoff:503, sciGPACutoff:3.49, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:5 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'Texas A&M University COM',                              state:'TX', type:'MD', fee:55  , avgGPA:3.69, avgMCAT:509, gpa10:3.54, gpa90:3.84, mcat10:503, mcat90:515, gpaCutoff:3.5, mcatCutoff:501, sciGPACutoff:3.45, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:4 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of Florida COM',                             state:'FL', type:'MD', fee:30  , avgGPA:3.86, avgMCAT:515, gpa10:3.73, gpa90:3.99, mcat10:510, mcat90:520, gpaCutoff:3.69, mcatCutoff:508, sciGPACutoff:3.64, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'research,primary_care', selectivityPenalty:8 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'Florida State University COM',                          state:'FL', type:'MD', fee:30  , avgGPA:3.8, avgMCAT:507, gpa10:3.65, gpa90:3.95, mcat10:501, mcat90:513, gpaCutoff:3.61, mcatCutoff:499, sciGPACutoff:3.56, residentStrength:'strong'    , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,underserved,rural', selectivityPenalty:3 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'University of South Florida Morsani COM',               state:'FL', type:'MD', fee:30  , avgGPA:3.95, avgMCAT:520, gpa10:3.82, gpa90:4.0, mcat10:515, mcat90:525, gpaCutoff:3.78, mcatCutoff:513, sciGPACutoff:3.73, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:6 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'University of Alabama Birmingham SOM',                  state:'AL', type:'MD', fee:60  , avgGPA:3.83, avgMCAT:509, gpa10:3.68, gpa90:3.98, mcat10:503, mcat90:515, gpaCutoff:3.64, mcatCutoff:501, sciGPACutoff:3.59, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:4 },
  { name:'University of South Carolina SOM',                      state:'SC', type:'MD', fee:100 , avgGPA:3.55, avgMCAT:507, gpa10:3.4, gpa90:3.7, mcat10:501, mcat90:513, gpaCutoff:3.36, mcatCutoff:499, sciGPACutoff:3.31, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:2 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Medical University of South Carolina',                  state:'SC', type:'MD', fee:100 , avgGPA:3.7, avgMCAT:511, gpa10:3.56, gpa90:3.84, mcat10:505, mcat90:517, gpaCutoff:3.52, mcatCutoff:503, sciGPACutoff:3.47, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:4 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'Mercer University School of Medicine',                  state:'GA', type:'MD', fee:85  , avgGPA:3.64, avgMCAT:504, gpa10:3.49, gpa90:3.79, mcat10:498, mcat90:510, gpaCutoff:3.45, mcatCutoff:496, sciGPACutoff:3.4, residentStrength:'exclusive' , research:'low'   , serviceWeight:'high'  , ecWeight:'high'  , missionFit:'primary_care,underserved,rural', selectivityPenalty:2 },
  { name:'Louisiana State University SSOM',                       state:'LA', type:'MD', fee:50  , avgGPA:3.76, avgMCAT:509, gpa10:3.61, gpa90:3.91, mcat10:503, mcat90:515, gpaCutoff:3.57, mcatCutoff:501, sciGPACutoff:3.52, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:2 },
  { name:'University of Kentucky COM',                            state:'KY', type:'MD', fee:60  , avgGPA:3.82, avgMCAT:506, gpa10:3.67, gpa90:3.97, mcat10:500, mcat90:512, gpaCutoff:3.63, mcatCutoff:498, sciGPACutoff:3.58, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:3 },
  { name:'University of Louisville SOM',                          state:'KY', type:'MD', fee:60  , avgGPA:3.73, avgMCAT:508, gpa10:3.58, gpa90:3.88, mcat10:502, mcat90:514, gpaCutoff:3.54, mcatCutoff:500, sciGPACutoff:3.49, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:3 },
  { name:'West Virginia University SOM',                          state:'WV', type:'MD', fee:100 , avgGPA:3.62, avgMCAT:503, gpa10:3.47, gpa90:3.77, mcat10:497, mcat90:509, gpaCutoff:3.43, mcatCutoff:495, sciGPACutoff:3.38, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:2 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Penn State College of Medicine',                        state:'PA', type:'MD', fee:90  , avgGPA:3.75, avgMCAT:511, gpa10:3.61, gpa90:3.89, mcat10:505, mcat90:517, gpaCutoff:3.57, mcatCutoff:503, sciGPACutoff:3.52, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,research', selectivityPenalty:6 },
  { name:'SUNY Upstate Medical University',                       state:'NY', type:'MD', fee:95  , avgGPA:3.63, avgMCAT:510, gpa10:3.49, gpa90:3.77, mcat10:504, mcat90:516, gpaCutoff:3.45, mcatCutoff:502, sciGPACutoff:3.4, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:4 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'SUNY Downstate Health Sciences',                        state:'NY', type:'MD', fee:100 , avgGPA:3.55, avgMCAT:507, gpa10:3.4, gpa90:3.7, mcat10:501, mcat90:513, gpaCutoff:3.36, mcatCutoff:499, sciGPACutoff:3.31, residentStrength:'strong'    , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:3 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'Albany Medical College',                                state:'NY', type:'MD', fee:100 , avgGPA:3.6, avgMCAT:511, gpa10:3.46, gpa90:3.74, mcat10:505, mcat90:517, gpaCutoff:3.42, mcatCutoff:503, sciGPACutoff:3.37, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:4 },
  { name:'NYMC School of Medicine', yieldSensitive:true,                               state:'NY', type:'MD', fee:100 , avgGPA:3.59, avgMCAT:514, gpa10:3.45, gpa90:3.73, mcat10:508, mcat90:520, gpaCutoff:3.41, mcatCutoff:506, sciGPACutoff:3.36, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:4 },
  // ── COMPETITIVE MD ──────────────────────────────────────────────
  { name:'Hofstra Zucker School of Medicine',                     state:'NY', type:'MD', fee:100 , avgGPA:3.82, avgMCAT:517, gpa10:3.69, gpa90:3.95, mcat10:512, mcat90:522, gpaCutoff:3.65, mcatCutoff:510, sciGPACutoff:3.6, residentStrength:'none'      , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:8 },
  // ── MID-TIER MD ─────────────────────────────────────────────────
  { name:'University of Vermont Larner COM',                      state:'VT', type:'MD', fee:95  , avgGPA:3.71, avgMCAT:514, gpa10:3.57, gpa90:3.85, mcat10:508, mcat90:520, gpaCutoff:3.53, mcatCutoff:506, sciGPACutoff:3.48, residentStrength:'mild'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:5 },
  { name:'University of Connecticut SOM',                         state:'CT', type:'MD', fee:95  , avgGPA:3.76, avgMCAT:513, gpa10:3.62, gpa90:3.9, mcat10:507, mcat90:519, gpaCutoff:3.58, mcatCutoff:505, sciGPACutoff:3.53, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:5 },
  { name:'University of Massachusetts Chan SOM',                  state:'MA', type:'MD', fee:0   , avgGPA:3.74, avgMCAT:517, gpa10:3.6, gpa90:3.88, mcat10:511, mcat90:523, gpaCutoff:3.56, mcatCutoff:509, sciGPACutoff:3.51, residentStrength:'exclusive' , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:10 },
  { name:'University of Maryland SOM',                            state:'MD', type:'MD', fee:85  , avgGPA:3.78, avgMCAT:516, gpa10:3.64, gpa90:3.92, mcat10:510, mcat90:522, gpaCutoff:3.6, mcatCutoff:508, sciGPACutoff:3.55, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'research', selectivityPenalty:8 },
  { name:'Uniformed Services University USUHS',                   state:'MD', type:'MD', fee:0   , avgGPA:3.72, avgMCAT:512, gpa10:3.58, gpa90:3.86, mcat10:506, mcat90:518, gpaCutoff:3.54, mcatCutoff:504, sciGPACutoff:3.49, residentStrength:'none'      , research:'medium', serviceWeight:'high'  , ecWeight:'high'  , missionFit:'primary_care,underserved', selectivityPenalty:8 },
  { name:'Oregon Health & Science University SOM',                state:'OR', type:'MD', fee:100 , avgGPA:3.65, avgMCAT:509, gpa10:3.51, gpa90:3.79, mcat10:503, mcat90:515, gpaCutoff:3.47, mcatCutoff:501, sciGPACutoff:3.42, residentStrength:'strong'    , research:'medium', serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:6 },
  // ── STATE/REGIONAL MD ───────────────────────────────────────────
  { name:'University of Nevada Reno SOM',                         state:'NV', type:'MD', fee:60  , avgGPA:3.58, avgMCAT:505, gpa10:3.43, gpa90:3.73, mcat10:499, mcat90:511, gpaCutoff:3.39, mcatCutoff:497, sciGPACutoff:3.34, residentStrength:'exclusive' , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural,underserved', selectivityPenalty:2 },
  { name:'University of Hawaii John A. Burns SOM',                state:'HI', type:'MD', fee:50  , avgGPA:3.77, avgMCAT:512, gpa10:3.62, gpa90:3.92, mcat10:506, mcat90:518, gpaCutoff:3.58, mcatCutoff:504, sciGPACutoff:3.53, residentStrength:'exclusive' , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:2 },
  // ── DO PROGRAMS ─────────────────────────────────────────────────
  { name:'Des Moines University COM',                             state:'IA', type:'DO', fee:50  , avgGPA:3.57, avgMCAT:509, gpa10:3.4, gpa90:3.74, mcat10:503, mcat90:515, gpaCutoff:3.36, mcatCutoff:501, sciGPACutoff:3.31, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'Kirksville College of Osteopathic Medicine',            state:'MO', type:'DO', fee:55  , avgGPA:3.69, avgMCAT:504, gpa10:3.52, gpa90:3.86, mcat10:498, mcat90:510, gpaCutoff:3.48, mcatCutoff:496, sciGPACutoff:3.43, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:0 },
  { name:'A.T. Still University SOMA',                            state:'AZ', type:'DO', fee:55  , avgGPA:3.45, avgMCAT:505, gpa10:3.28, gpa90:3.62, mcat10:499, mcat90:511, gpaCutoff:3.24, mcatCutoff:497, sciGPACutoff:3.19, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Midwestern University AZCOM',                           state:'AZ', type:'DO', fee:60  , avgGPA:3.53, avgMCAT:507, gpa10:3.36, gpa90:3.7, mcat10:501, mcat90:513, gpaCutoff:3.32, mcatCutoff:499, sciGPACutoff:3.27, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'Midwestern University CCOM',                            state:'IL', type:'DO', fee:60  , avgGPA:3.63, avgMCAT:510, gpa10:3.46, gpa90:3.8, mcat10:504, mcat90:516, gpaCutoff:3.42, mcatCutoff:502, sciGPACutoff:3.37, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'PCOM Philadelphia',                                     state:'PA', type:'DO', fee:55  , avgGPA:3.5, avgMCAT:505, gpa10:3.33, gpa90:3.67, mcat10:499, mcat90:511, gpaCutoff:3.29, mcatCutoff:497, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'PCOM Georgia',                                          state:'GA', type:'DO', fee:55  , avgGPA:3.5, avgMCAT:504, gpa10:3.33, gpa90:3.67, mcat10:498, mcat90:510, gpaCutoff:3.29, mcatCutoff:496, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Lake Erie COM – Bradenton',                             state:'FL', type:'DO', fee:50  , avgGPA:3.5, avgMCAT:503, gpa10:3.33, gpa90:3.67, mcat10:497, mcat90:509, gpaCutoff:3.29, mcatCutoff:495, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'Lake Erie COM – Erie',                                  state:'PA', type:'DO', fee:50  , avgGPA:3.5, avgMCAT:503, gpa10:3.33, gpa90:3.67, mcat10:497, mcat90:509, gpaCutoff:3.29, mcatCutoff:495, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'Touro University California COM',                       state:'CA', type:'DO', fee:75  , avgGPA:3.58, avgMCAT:506, gpa10:3.41, gpa90:3.75, mcat10:500, mcat90:512, gpaCutoff:3.37, mcatCutoff:498, sciGPACutoff:3.32, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Touro University Nevada COM',                           state:'NV', type:'DO', fee:65  , avgGPA:3.48, avgMCAT:504, gpa10:3.31, gpa90:3.65, mcat10:498, mcat90:510, gpaCutoff:3.27, mcatCutoff:496, sciGPACutoff:3.22, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Western University COMP',                               state:'CA', type:'DO', fee:70  , avgGPA:3.66, avgMCAT:508, gpa10:3.49, gpa90:3.83, mcat10:502, mcat90:514, gpaCutoff:3.45, mcatCutoff:500, sciGPACutoff:3.4, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:0 },
  { name:'Rocky Vista University COM',                            state:'CO', type:'DO', fee:60  , avgGPA:3.55, avgMCAT:506, gpa10:3.38, gpa90:3.72, mcat10:500, mcat90:512, gpaCutoff:3.34, mcatCutoff:498, sciGPACutoff:3.29, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:0 },
  { name:'Kansas City University COM',                            state:'MO', type:'DO', fee:50  , avgGPA:3.64, avgMCAT:507, gpa10:3.47, gpa90:3.81, mcat10:501, mcat90:513, gpaCutoff:3.43, mcatCutoff:499, sciGPACutoff:3.38, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care', selectivityPenalty:0 },
  { name:'Ohio University Heritage COM',                          state:'OH', type:'DO', fee:50  , avgGPA:3.68, avgMCAT:504, gpa10:3.51, gpa90:3.85, mcat10:498, mcat90:510, gpaCutoff:3.47, mcatCutoff:496, sciGPACutoff:3.42, residentStrength:'mild'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural,underserved', selectivityPenalty:0 },
  { name:'Michigan State University COM',                         state:'MI', type:'DO', fee:55  , avgGPA:3.6, avgMCAT:507, gpa10:3.43, gpa90:3.77, mcat10:501, mcat90:513, gpaCutoff:3.39, mcatCutoff:499, sciGPACutoff:3.34, residentStrength:'mild'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,underserved', selectivityPenalty:0 },
  { name:'Nova Southeastern University KPCOM',                    state:'FL', type:'DO', fee:60  , avgGPA:3.6, avgMCAT:504, gpa10:3.43, gpa90:3.77, mcat10:498, mcat90:510, gpaCutoff:3.39, mcatCutoff:496, sciGPACutoff:3.34, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Edward Via COM – Virginia',                             state:'VA', type:'DO', fee:50  , avgGPA:3.7, avgMCAT:502, gpa10:3.53, gpa90:3.87, mcat10:496, mcat90:508, gpaCutoff:3.49, mcatCutoff:494, sciGPACutoff:3.44, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural,underserved', selectivityPenalty:0 },
  { name:'Campbell University JW COM',                            state:'NC', type:'DO', fee:50  , avgGPA:3.6, avgMCAT:505, gpa10:3.43, gpa90:3.77, mcat10:499, mcat90:511, gpaCutoff:3.39, mcatCutoff:497, sciGPACutoff:3.34, residentStrength:'mild'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:0 },
  { name:'Philadelphia COM',                                      state:'PA', type:'DO', fee:50  , avgGPA:3.5, avgMCAT:505, gpa10:3.33, gpa90:3.67, mcat10:499, mcat90:511, gpaCutoff:3.29, mcatCutoff:497, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'New York Institute of Technology COM',                  state:'NY', type:'DO', fee:60  , avgGPA:3.62, avgMCAT:506, gpa10:3.45, gpa90:3.79, mcat10:500, mcat90:512, gpaCutoff:3.41, mcatCutoff:498, sciGPACutoff:3.36, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Rowan University School of Osteopathic Med',            state:'NJ', type:'DO', fee:60  , avgGPA:3.57, avgMCAT:505, gpa10:3.4, gpa90:3.74, mcat10:499, mcat90:511, gpaCutoff:3.36, mcatCutoff:497, sciGPACutoff:3.31, residentStrength:'mild'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'underserved,primary_care', selectivityPenalty:0 },
  { name:'Sam Houston State University COM',                      state:'TX', type:'DO', fee:50  , avgGPA:3.54, avgMCAT:501, gpa10:3.37, gpa90:3.71, mcat10:495, mcat90:507, gpaCutoff:3.33, mcatCutoff:493, sciGPACutoff:3.28, residentStrength:'mild'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural,underserved', selectivityPenalty:0 },
  { name:'Arkansas College of Osteopathic Medicine',              state:'AR', type:'DO', fee:50  , avgGPA:3.5, avgMCAT:500, gpa10:3.33, gpa90:3.67, mcat10:494, mcat90:506, gpaCutoff:3.29, mcatCutoff:492, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'medium', ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:0 },
  { name:'Pacific Northwest University COM',                      state:'WA', type:'DO', fee:55  , avgGPA:3.5, avgMCAT:504, gpa10:3.33, gpa90:3.67, mcat10:498, mcat90:510, gpaCutoff:3.29, mcatCutoff:496, sciGPACutoff:3.24, residentStrength:'none'      , research:'low'   , serviceWeight:'high'  , ecWeight:'medium', missionFit:'primary_care,rural', selectivityPenalty:0 },
];

/* ─── NEW SCORING ENGINE v2 ─────────────────────────────────────────────────
 *
 * LAYER 1 — Hard pre-screen gate (unpublished cutoffs)
 *   Many schools use science GPA and MCAT floors to auto-screen before
 *   holistic review. If the applicant is below these, the app is discarded.
 *   We model this as a hard exclusion — school is removed entirely.
 *
 * LAYER 2 — Percentile positioning (where you land in their distribution)
 *   Instead of raw delta (gpa - avg), we calculate where the applicant lands
 *   in the school's 10th–90th percentile band for both GPA and MCAT.
 *   Score of 0 = at 10th percentile, 100 = at 90th percentile.
 *   This is how MSAR data actually works and what adcoms care about.
 *
 * LAYER 3 — Holistic factor scoring
 *   Research: weighted by school's research emphasis
 *   Service (volunteering): weighted by school's serviceWeight
 *   Extracurriculars: weighted by school's ecWeight
 *   Clinical hours: baseline expectation
 *   Shadowing: baseline expectation
 *
 * LAYER 4 — Residency modifier
 *   "exclusive" state schools: +30 in-state, -25 out-of-state
 *   "strong":   +18 in-state, -12 out-of-state
 *   "mild":     +8  in-state, no out-of-state penalty
 *   "none":     no modifier (private schools, national programs)
 *
 * LAYER 5 — Selectivity penalty
 *   Top schools have a real-world acceptance-rate penalty baked in.
 *   A 3.95/524 applicant to Harvard is still a reach because ~3% acceptance.
 *
 * LAYER 3b — Splitter affinity
 *   Detects GPA/MCAT imbalance vs national pool (avg GPA 3.72, MCAT 511).
 *   MCAT splitters boosted at research-heavy schools, penalized at mission schools.
 *   GPA splitters boosted at mission/service schools, penalized at research schools.
 *
 * LAYER 6 — Yield protection flag
 *   Schools may reject overqualified applicants they expect won't enroll.
 *   Flagged (not penalized) when applicant is above 90th pct on both metrics.
 *
 * TIER THRESHOLDS (out of ~200 max score):
 *   score >= 115 → Safety
 *   score >= 70  → Target
 *   score >= 30  → Reach
 *   score <  30  → Excluded (too big a stretch to list)
 * ─────────────────────────────────────────────────────────────────────────── */

function percentileScore(value, p10, p90) {
  // Returns 0–100 based on where value sits in the 10th–90th band
  // Below 10th = negative (can go to -50); above 90th = 100+ (capped at 120)
  if (p90 === p10) return 50;
  const raw = ((value - p10) / (p90 - p10)) * 100;
  return Math.max(-50, Math.min(120, raw));
}

function scoreResearch(schoolResearch, applicantResearch) {
  const map = { none: 0, some: 1, extensive: 2 };
  const schoolMap = { low: 0, medium: 1, high: 2 };
  const app = map[applicantResearch] ?? 1;
  const sch = schoolMap[schoolResearch] ?? 1;
  const delta = app - sch;
  if (delta >= 1) return 8;   // meets or exceeds expectation
  if (delta === 0) return 4;  // on par
  if (delta === -1) return -6; // below expectation
  return -12;                  // well below (extensive school, no research)
}

function scoreService(weight, volunteeringHours) {
  // volunteeringHours: "none" <50, "some" 50-200, "extensive" 200+
  const hrMap = { none: 0, some: 1, extensive: 2 };
  const wtMap = { low: 0, medium: 1, high: 2 };
  const hrs = hrMap[volunteeringHours] ?? 1;
  const wt = wtMap[weight] ?? 1;
  if (hrs === 2) return wt === 2 ? 10 : wt === 1 ? 7 : 4;
  if (hrs === 1) return wt === 2 ? 4 : 3;
  return wt === 2 ? -5 : 0; // high-service school, no volunteering = penalty
}

function scoreEC(weight, ecLevel) {
  // ecLevel: "none", "some", "extensive"
  const lvlMap = { none: 0, some: 1, extensive: 2 };
  const wtMap  = { low: 0, medium: 1, high: 2 };
  const lv = lvlMap[ecLevel] ?? 1;
  const wt = wtMap[weight] ?? 1;
  if (lv === 2) return wt === 2 ? 9 : 5;
  if (lv === 1) return wt === 2 ? 4 : 2;
  return wt === 2 ? -4 : 0;
}

function scoreClinical(hours) {
  // hours: "none" <100, "some" 100-500, "extensive" 500+
  if (hours === "extensive") return 8;
  if (hours === "some") return 3;
  return -6; // all schools expect some clinical
}

function scoreShadowing(hours) {
  // hours: "none" 0, "some" 1-100, "extensive" 100+
  if (hours === "extensive") return 5;
  if (hours === "some") return 2;
  return -3;
}

function residencyModifier(school, applicantState) {
  const isResident = school.state === applicantState;
  switch (school.residentStrength) {
    case "exclusive": return isResident ?  30 : -25;
    case "strong":    return isResident ?  18 : -12;
    case "mild":      return isResident ?   8 :   0;
    default:          return 0; // private / national schools
  }
}


/* ─────────────────────────────────────────────────────────────────
 * LAYER 2 UPGRADE: Per-school GPA/MCAT weighting
 *   Research-heavy schools (Hopkins, Mayo) weight MCAT more heavily —
 *   they treat MCAT as a proxy for research aptitude.
 *   Mission/service schools (Georgetown, Loyola) care more about GPA —
 *   they want consistent, committed performers.
 * ─────────────────────────────────────────────────────────────────*/
function getMcatWeight(school) {
  if (school.research === 'high') return 0.58;
  if (school.research === 'low' && school.serviceWeight === 'high') return 0.42;
  if (school.research === 'low') return 0.45;
  return 0.50;
}

/* ─────────────────────────────────────────────────────────────────
 * LAYER 3b: Splitter detection + school affinity matching
 *   A "splitter" has a notable GPA/MCAT imbalance. Schools have known
 *   preferences — research schools forgive low GPA if MCAT is elite;
 *   mission schools reward sustained GPA over test performance.
 *   Calibrated against national matriculant pool (GPA avg 3.72 SD 0.15,
 *   MCAT avg 511 SD 6).
 * ─────────────────────────────────────────────────────────────────*/
function detectSplitter(gpa, mcat) {
  const gpaZ  = (gpa - 3.72) / 0.15;
  const mcatZ = (mcat - 511) / 6;
  const delta = mcatZ - gpaZ;
  if (delta >  1.3) return 'mcat'; // MCAT notably stronger than GPA
  if (delta < -1.3) return 'gpa';  // GPA notably stronger than MCAT
  return 'balanced';
}

function splitterBonus(school, splitterType) {
  if (splitterType === 'mcat') {
    if (school.research === 'high') return 10;
    if (school.research === 'low' && school.serviceWeight === 'high') return -6;
    return 0;
  }
  if (splitterType === 'gpa') {
    if (school.research === 'low' && school.serviceWeight === 'high') return 10;
    if (school.research === 'high') return -6;
    return 0;
  }
  return 0;
}

/* ─────────────────────────────────────────────────────────────────
 * LAYER 6: Yield protection detection
 *   Schools documented to reject overqualified applicants (those they expect
 *   will matriculate elsewhere). Only fires on schools marked yieldSensitive.
 *   Overqualified = GPA notably above avg AND/OR MCAT notably above avg.
 *   Uses avg (not 90th pct) because adcoms compare you to their typical admit.
 * ─────────────────────────────────────────────────────────────────*/
function isYieldRisk(school, p) {
  if (!school.yieldSensitive) return false;
  // Flagged if the applicant is clearly above this school's typical admit on
  // BOTH dimensions — this is what makes adcoms suspect they're a backup pick
  const aboveAvgGPA  = p.gpa  > school.avgGPA  + 0.12;
  const aboveAvgMCAT = p.mcat > school.avgMCAT + 4;
  return aboveAvgGPA && aboveAvgMCAT;
}

function yieldRiskLevel(school, p) {
  if (!school.yieldSensitive) return null;
  const gpaGap  = p.gpa  - school.avgGPA;
  const mcatGap = p.mcat - school.avgMCAT;
  if (gpaGap > 0.25 && mcatGap > 8)  return 'high';
  if (gpaGap > 0.12 && mcatGap > 4)  return 'moderate';
  return null;
}

/* ─────────────────────────────────────────────────────────────────
 * List health analyzer — post-generation composition check
 * ─────────────────────────────────────────────────────────────────*/
function analyzeListHealth(list) {
  const counts = { reach: list.reach.length, target: list.target.length, safety: list.safety.length };
  const total  = counts.reach + counts.target + counts.safety;
  const warnings = [];
  if (total === 0) return { warnings, counts };
  // List size check — consultant consensus: 15-22 schools for MD, 10-18 for DO
  // Note: list is already capped at 19 max (6 reach + 8 target + 5 safety)
  // Size warnings only fire when the algorithm genuinely couldn't find enough schools
  if (total < 8)
    warnings.push({ type:'list_too_small', msg:`We found ${total} school${total===1?'':'s'} that match your profile right now. We'd encourage looking at DO programs too — they have incredible physicians and the path is just as meaningful.` });
  else if (total < 12)
    warnings.push({ type:'list_small', msg:`Your list has ${total} schools. Adding a few DO programs could give you more options and a stronger safety net — many DO grads match into the same specialties as MD grads.` });
  if (counts.safety === 0)
    warnings.push({ type:'no_safety',    msg:"Your list doesn't have any high-probability schools yet. Adding 2–4 would give you a much stronger safety net — these are schools where you're genuinely competitive." });
  else if (counts.safety < 2)
    warnings.push({ type:'low_safety',   msg:"You have 1 high-probability school. Adding 1–2 more would give you real peace of mind — it's always good to know you have solid options." });
  if (counts.reach / total > 0.55)
    warnings.push({ type:'reach_heavy',  msg:"Most of your list is reach schools. That's ambitious — which is great — but adding a few more targets would give you a much healthier balance." });
  if (counts.target === 0)
    warnings.push({ type:'no_target',    msg:"Your list is missing some middle-tier schools where you're genuinely competitive. These are often where students end up happiest." });
  // Geographic diversity check
  const REGION_MAP = {
    'Northeast': ['MA','CT','NY','NJ','PA','RI','NH','VT','ME','MD','DC','DE'],
    'Southeast': ['FL','GA','NC','SC','VA','TN','AL','MS','LA','AR','KY','WV'],
    'Midwest':   ['OH','IN','IL','MI','WI','MN','IA','MO','ND','SD','NE','KS'],
    'Southwest': ['TX','OK','NM','AZ'],
    'West':      ['CA','OR','WA','NV','ID','MT','WY','CO','UT','AK','HI'],
  };
  const allSchools = [...list.reach, ...list.target, ...list.safety];
  if (allSchools.length > 6) {
    const regionCounts = {};
    allSchools.forEach(s => {
      for (const [region, states] of Object.entries(REGION_MAP)) {
        if (states.includes(s.state)) regionCounts[region] = (regionCounts[region] || 0) + 1;
      }
    });
    const topEntry = Object.entries(regionCounts).sort((a, b) => b[1] - a[1])[0];
    if (topEntry && topEntry[1] / allSchools.length > 0.55) {
      const pct = Math.round(topEntry[1] / allSchools.length * 100);
      warnings.push({ type:'geo_cluster', msg:`${pct}% of your schools are in the ${topEntry[0]}. Consider geographic spread — interview travel costs add up, and regional concentration increases risk.` });
    }
  }
  return { warnings, counts };
}

/* ─────────────────────────────────────────────────────────────────
 * GPA TREND MODIFIER
 * An upward trend (e.g. 2.9 → 3.9) signals maturation and resilience —
 * adcoms at mission/community schools explicitly look for this. A
 * downward trend (e.g. 3.9 → 3.2) is a red flag at research-heavy
 * schools that interpret decline as burnout or poor fit.
 * Applied universally but weighted by school type.
 * ─────────────────────────────────────────────────────────────────*/
function gpaTrendModifier(school, gpaTrend) {
  if (!gpaTrend || gpaTrend === 'flat') return 0;
  const fits = (school.missionFit || 'balanced').split(',');
  const isMission = fits.some(f => f === 'primary_care' || f === 'underserved' || f === 'rural');
  const isResearch = fits[0] === 'research';
  if (gpaTrend === 'upward') {
    if (isMission)  return 12; // mission schools love the comeback story
    if (isResearch) return 5;  // research schools appreciate it less — they want sustained performance
    return 8;                  // most schools reward upward trend meaningfully
  }
  if (gpaTrend === 'downward') {
    if (isResearch) return -14; // research schools heavily penalize — suggests burnout
    if (isMission)  return -6;  // mission schools care less but still notice
    return -10;
  }
  return 0;
}

/* ─────────────────────────────────────────────────────────────────
 * URM / FIRST-GEN MODIFIER
 * Underrepresented in Medicine status (Black, Hispanic/Latino, Native
 * American, Pacific Islander) and first-generation college student
 * status are documented institutional priorities at most US medical
 * schools. The effect is largest at mission and community programs.
 * Research schools also value diversity but the acceptance rate delta
 * is smaller there because overall acceptance rates are lower.
 *
 * Calibration: URiM acceptance rates at mission schools run ~2-3x the
 * overall rate. At research-heavy schools the delta is smaller (~1.5x).
 * We model this as a score boost, not a guaranteed tier change.
 * ─────────────────────────────────────────────────────────────────*/
function urimModifier(school, urim, firstGen) {
  if (!urim && !firstGen) return 0;
  const fits = (school.missionFit || 'balanced').split(',');
  const isMission  = fits.some(f => f === 'primary_care' || f === 'underserved' || f === 'rural');
  const isResearch = fits[0] === 'research';
  let boost = 0;
  if (urim) {
    if (isMission)  boost += 22; // largest effect — these schools are explicitly building diverse workforce
    if (isResearch) boost += 12; // still meaningful — diversity is a stated priority
    else            boost += 17; // general / balanced schools
  }
  if (firstGen) {
    if (isMission)  boost += 8;  // community schools heavily value first-gen
    else            boost += 5;  // acknowledged everywhere, primary signal at mission schools
  }
  return boost;
}

/* ─────────────────────────────────────────────────────────────────
 * MISSION ALIGNMENT SCORING
 * Medical schools have explicit training missions. A student who wants
 * to do rural primary care should apply to different schools than one
 * aiming for academic surgery. We score how well the student's stated
 * specialty intent matches the school's stated mission.
 *
 * specialty options: 'research' | 'primary_care' | 'surgery' | 'global_health' | 'underserved' | 'undecided'
 * missionFit on schools: comma-separated priority list (e.g. 'primary_care,rural')
 * ─────────────────────────────────────────────────────────────────*/
function scoreMissionAlignment(school, specialty) {
  if (!specialty || specialty === 'undecided') return 0; // no signal, no adjustment
  const fits = (school.missionFit || 'balanced').split(',').map(s => s.trim());
  const primary = fits[0];
  const isMatch     = fits.includes(specialty);
  const isMismatch  = !isMatch && primary !== 'balanced';

  // Strong match: school's primary mission matches student's goal
  if (primary === specialty)                   return 14;
  // Partial match: in the list but not primary
  if (isMatch)                                 return 7;
  // Soft mismatch: school leans the other way, but not a hard conflict
  if (isMismatch && specialty === 'research' && fits.every(f => f === 'primary_care' || f === 'rural')) return -8;
  if (isMismatch && (specialty === 'primary_care' || specialty === 'underserved') && primary === 'research') return -5;
  // Balanced schools: no penalty regardless of specialty
  return 0;
}

/* ─────────────────────────────────────────────────────────────────
 * APPLICATION TIMING MODIFIER
 * AMCAS/AACOMAS rolling admissions means the same stats = different
 * outcomes depending on when you submit. Seats fill from June onward;
 * by October, 40-60% of class is already filled at many schools.
 * Modifier is applied per-school only if the school uses rolling admissions.
 * All MD schools use rolling; most DO schools do too.
 * ─────────────────────────────────────────────────────────────────*/
function timingModifier(submitTiming) {
  const map = {
    'june':    +18,  // Early bird — massive advantage at rolling schools
    'july':    +8,   // Solid early — most competitive applicants aim here
    'august':   0,   // Average — benchmark
    'september': -12, // Late — meaningful seats already filled
    'october':  -22, // We'll work around it — fewer seats available
  };
  return map[submitTiming] ?? 0;
}

/* ─────────────────────────────────────────────────────────────────
 * CARS SUBSCORE PENALTY
 * Schools with known CARS sensitivity (carsFloor) apply a soft penalty
 * if the applicant is below their floor. We don't hard-exclude (few US
 * schools publish hard floors) but we do apply a meaningful score hit
 * that reflects the real admissions disadvantage.
 * ─────────────────────────────────────────────────────────────────*/
function carsModifier(school, cars) {
  if (!school.carsFloor || !cars || cars <= 0) return 0;
  const gap = cars - school.carsFloor;
  if (gap >= 0)  return 0;       // At or above floor — no penalty
  if (gap === -1) return -8;     // 1 point below — notable risk
  if (gap === -2) return -16;    // 2 below — significant
  return -25;                    // 3+ below — very high risk at this school
}

function scoreFit(s, p) {
  // LAYER 1: Hard pre-screen gate
  const sgpa = parseFloat(p.sgpa) || p.gpa; // fall back to cumGPA if no sGPA
  if (sgpa < s.sciGPACutoff) return null;   // auto-screened out
  if (p.gpa < s.gpaCutoff)   return null;
  if (p.mcat < s.mcatCutoff) return null;

  // LAYER 2: Percentile positioning — per-school GPA/MCAT weighting
  const gpaPercentile  = percentileScore(p.gpa,  s.gpa10,  s.gpa90);
  const mcatPercentile = percentileScore(p.mcat, s.mcat10, s.mcat90);
  const mcatW = getMcatWeight(s);
  const academicScore  = gpaPercentile * (1 - mcatW) + mcatPercentile * mcatW;

  // LAYER 3: Holistic factors (max ~40 points)
  const holistic =
    scoreResearch(s.research,       p.research)  +
    scoreService(s.serviceWeight,   p.volunteering) +
    scoreEC(s.ecWeight,             p.extracurriculars) +
    scoreClinical(p.clinical) +
    scoreShadowing(p.shadowing);

  // LAYER 3b: Splitter affinity adjustment
  const splitter    = detectSplitter(p.gpa, p.mcat);
  const splitterAdj = splitterBonus(s, splitter);

  // LAYER 4: Residency modifier
  const residency = residencyModifier(s, p.state);

  // LAYER 5: Selectivity penalty
  const penalty = s.selectivityPenalty || 0;

  // LAYER 6: Application timing modifier (rolling admissions effect)
  const timing = timingModifier(p.submitTiming || 'august');

  // LAYER 7: CARS subscore modifier
  const carsAdj = carsModifier(s, parseInt(p.cars) || 0);

  // LAYER 8: Mission alignment
  const missionAdj = scoreMissionAlignment(s, p.specialty);

  // LAYER 9: GPA trend
  const trendAdj = gpaTrendModifier(s, p.gpaTrend);

  // LAYER 10: URM / First-gen
  const urimAdj = urimModifier(s, p.urim, p.firstGen);

  const total = academicScore + holistic + splitterAdj + residency + timing + carsAdj + missionAdj + trendAdj + urimAdj - penalty;
  return total;
}

function getBreakdown(s, p) {
  const sgpa = parseFloat(p.sgpa) || p.gpa;
  if (sgpa < s.sciGPACutoff || p.gpa < s.gpaCutoff || p.mcat < s.mcatCutoff) return null;
  const gpaP   = percentileScore(p.gpa, s.gpa10, s.gpa90);
  const mcatP  = percentileScore(p.mcat, s.mcat10, s.mcat90);
  const mcatW  = getMcatWeight(s);
  const academic  = Math.round(gpaP * (1 - mcatW) + mcatP * mcatW);
  const holistic  = Math.round(
    scoreResearch(s.research, p.research) +
    scoreService(s.serviceWeight, p.volunteering) +
    scoreEC(s.ecWeight, p.extracurriculars) +
    scoreClinical(p.clinical) +
    scoreShadowing(p.shadowing)
  );
  const sType     = detectSplitter(p.gpa, p.mcat);
  const splAdj    = splitterBonus(s, sType);
  const residency = residencyModifier(s, p.state);
  const penalty   = -(s.selectivityPenalty || 0);
  const timing     = timingModifier(p.submitTiming || 'august');
  const carsAdj    = carsModifier(s, parseInt(p.cars) || 0);
  const missionAdj = scoreMissionAlignment(s, p.specialty);
  const trendAdj   = gpaTrendModifier(s, p.gpaTrend);
  const urimAdj    = urimModifier(s, p.urim, p.firstGen);
  return { academic, holistic, splAdj, residency, penalty, timing, carsAdj, missionAdj, trendAdj, urimAdj,
           splitterFit: splAdj > 0 ? 'boosted' : splAdj < 0 ? 'penalized' : 'neutral' };
}

// Standard thresholds — calibrated to non-URiM applicant pool
const TIER_THRESHOLDS      = { safety: 115, target: 70, reach: 30 };
// URiM-adjusted thresholds — reflect documented ~1.5x acceptance advantage.
// URiM applicants are interviewed and accepted at ranges where non-URiM
// applicants typically are not. Sourced from AAMC diversity outcome reports.
const TIER_THRESHOLDS_URIM = { safety: 100, target: 60, reach: 22 };

function getTier(score, profile) {
  if (score === null) return null;
  const t = profile?.urim ? TIER_THRESHOLDS_URIM : TIER_THRESHOLDS;
  if (score >= t.safety) return 'safety';
  if (score >= t.target) return 'target';
  if (score >= t.reach)  return 'reach';
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// LIST CAPS — Applyst's core promise is saving applicants money.
// Showing every school that passes the threshold defeats the purpose.
// These caps produce a curated, budgetable list. Schools above the cap
// are stored in `trimmed` and surfaced as a transparency note.
// Calibrated to the 15-22 school advisor consensus, distributed by tier.
// ─────────────────────────────────────────────────────────────────────────────
const LIST_CAPS = { reach: 6, target: 8, safety: 5 };

/* ─────────────────────────────────────────────────────────────────
 * CONFIDENCE BANDS
 * A score of 71 and a score of 110 are both "target" — but they
 * represent very different levels of certainty. Confidence measures
 * how far the score sits from the nearest tier boundary.
 * This prevents the algorithm from presenting borderline placements
 * with the same visual weight as solid ones.
 * ─────────────────────────────────────────────────────────────────*/
function getConfidence(score, tier, profile) {
  if (score === null || !tier) return null;
  const t = profile?.urim ? TIER_THRESHOLDS_URIM : TIER_THRESHOLDS;
  // Distance above the lower boundary of this tier
  const lowerBound = tier === 'safety' ? t.safety : tier === 'target' ? t.target : t.reach;
  const margin = score - lowerBound;
  if (margin >= 25) return 'high';     // Comfortably in tier — strong signal
  if (margin >= 12) return 'moderate'; // Solid placement — some uncertainty
  return 'low';                        // Close call — one factor could shift this
}

function confidenceLabel(conf) {
  if (conf === 'high')     return { text: 'Strong fit',          color: '#27AE60', bg: 'rgba(39,174,96,0.08)',   border: 'rgba(39,174,96,0.2)'   };
  if (conf === 'moderate') return { text: 'Competitive',         color: '#D97706', bg: 'rgba(217,119,6,0.08)',   border: 'rgba(217,119,6,0.2)'   };
  return                          { text: 'Stretch — worth a shot',          color: '#9333EA', bg: 'rgba(147,51,234,0.08)', border: 'rgba(147,51,234,0.2)' };
}


function buildList(p) {
  const raw = { reach: [], target: [], safety: [] };
  SCHOOLS.forEach(s => {
    if (p.appType === "MD" && s.type === "DO") return;
    if (p.appType === "DO" && s.type === "MD") return;
    const sc = scoreFit(s, p);
    const tier = getTier(sc, p);
    if (tier) {
      const sc_r = Math.round(sc);
      raw[tier].push({ ...s, sc: sc_r, confidence: getConfidence(sc_r, tier, p), yieldRisk: isYieldRisk(s, p), yieldLevel: yieldRiskLevel(s, p), breakdown: getBreakdown(s, p) });
    }
  });
  // Sort each tier by score descending — best fit first
  ["reach","target","safety"].forEach(t => raw[t].sort((a,b) => b.sc - a.sc));
  // Apply caps — top N per tier make the list; the rest go to trimmed
  const out = { reach: [], target: [], safety: [], trimmed: { reach: [], target: [], safety: [] } };
  ["reach","target","safety"].forEach(t => {
    out[t]         = raw[t].slice(0, LIST_CAPS[t]);
    out.trimmed[t] = raw[t].slice(LIST_CAPS[t]);
  });
  return out;
}
const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];
const APP_STATUSES = ["Not Applied","Primary Sent","Secondary Received","Secondary Submitted","Interview Invited","Interview Scheduled","Waitlisted","Accepted","Rejected"];
const STATUS_COLORS = {
  "Not Applied":         { bg:"rgba(0,0,0,0.05)",   text:"#888",    border:"rgba(0,0,0,0.1)"   },
  "Primary Sent":        { bg:"rgba(74,108,247,0.08)", text:"#4A6CF7", border:"rgba(74,108,247,0.2)" },
  "Secondary Received":  { bg:"rgba(245,158,11,0.1)",  text:"#D97706", border:"rgba(245,158,11,0.2)" },
  "Secondary Submitted": { bg:"rgba(245,158,11,0.1)",  text:"#D97706", border:"rgba(245,158,11,0.2)" },
  "Interview Invited":   { bg:"rgba(139,92,246,0.1)",  text:"#7C3AED", border:"rgba(139,92,246,0.2)" },
  "Interview Scheduled": { bg:"rgba(139,92,246,0.1)",  text:"#7C3AED", border:"rgba(139,92,246,0.2)" },
  "Waitlisted":          { bg:"rgba(245,158,11,0.1)",  text:"#D97706", border:"rgba(245,158,11,0.2)" },
  "Accepted":            { bg:"rgba(39,174,96,0.1)",   text:"#27AE60", border:"rgba(39,174,96,0.2)"  },
  "Rejected":            { bg:"rgba(220,50,50,0.08)",  text:"#C0392B", border:"rgba(192,57,43,0.2)"  },
};
const STORY_QUESTIONS = [
  { id:"origin",    label:"Your origin moment",           prompt:"Describe the moment you knew you wanted to be a doctor. What were you doing, who was there, what did you feel?" },
  { id:"clinical",  label:"Most meaningful clinical experience", prompt:"What's the most impactful patient interaction you've had? What happened, and what did it teach you?" },
  { id:"challenge", label:"A challenge you overcame",     prompt:"Describe a time you failed or struggled in a medical or academic context. How did you respond?" },
  { id:"research",  label:"Research or academic passion", prompt:"What research or academic work are you most proud of? What drove you to pursue it?" },
  { id:"identity",  label:"What makes you different",     prompt:"What experience, perspective, or background do you bring that most applicants don't? Be specific." },
  { id:"whyschool", label:"How you choose schools",       prompt:"What do you look for in a medical school? Mission, location, curriculum, culture — what matters most to you?" },
  { id:"future",    label:"Your vision as a physician",   prompt:"What kind of doctor do you want to be, and what problem in medicine do you most want to work on?" },
];
const SECONDARY_PROMPTS = {

  // ── TOP MD TIER 1 ─────────────────────────────────────────────
  "Harvard Medical School": [
    { id:"hms1", label:"Significant challenge", prompt:"Please describe a significant challenge you have faced and what you learned from this experience. How has it influenced your development as a person and future physician? (250 words)" },
    { id:"hms2", label:"Why HMS", prompt:"How do you hope to contribute to the Harvard Medical School community? (250 words)" },
    { id:"hms3", label:"Adversity or disadvantage", prompt:"If you have faced any adversity or have come from a disadvantaged background, please describe how it has impacted your path to medicine. (250 words — optional)" },
  ],
  "Johns Hopkins School of Medicine": [
    { id:"jhu1", label:"Why Hopkins", prompt:"Why do you want to attend Johns Hopkins School of Medicine? How do our specific programs, research opportunities, or mission align with your goals? (300 words)" },
    { id:"jhu2", label:"Diversity & inclusion", prompt:"Please describe how your background, identity, or experiences will contribute to the diversity of the Johns Hopkins community. (300 words)" },
    { id:"jhu3", label:"Challenge or failure", prompt:"Describe a time when you failed or made a significant mistake. What did you learn and how did it change you? (300 words)" },
  ],
  "Stanford School of Medicine": [
    { id:"stan1", label:"Why Stanford", prompt:"Why do you want to attend Stanford School of Medicine? What specifically draws you to our community, curriculum, or research environment? (250 words)" },
    { id:"stan2", label:"Meaningful experience", prompt:"Describe an experience that has been particularly meaningful to you and why. How has it shaped your perspective on medicine? (250 words)" },
    { id:"stan3", label:"Uniqueness", prompt:"What unique perspective, skill, or experience do you bring that would enrich the Stanford medical community? (250 words)" },
  ],
  "UCSF School of Medicine": [
    { id:"ucsf1", label:"Why UCSF", prompt:"Briefly, why UCSF? What specifically excites you about our mission, programs, or community? (250 words)" },
    { id:"ucsf2", label:"Barriers to access", prompt:"UCSF is committed to serving the underserved. Describe any experiences you have had with populations facing barriers to health care access, and how these experiences have shaped your goals. (250 words)" },
    { id:"ucsf3", label:"Personal growth", prompt:"Describe a time when your core beliefs or values were challenged. How did you respond, and how did this experience promote your personal growth? (250 words)" },
  ],
  "Yale School of Medicine": [
    { id:"yale1", label:"Why Yale", prompt:"What specifically attracts you to Yale School of Medicine? How does Yale's curriculum and mission align with your professional goals? (250 words)" },
    { id:"yale2", label:"Contribution to community", prompt:"Describe how you will contribute to the Yale medical community and the field of medicine more broadly. (250 words)" },
    { id:"yale3", label:"Unique experience", prompt:"Please use this space to elaborate on any aspect of your background, experiences, or identity that you feel is important for the Admissions Committee to know. (250 words — optional)" },
  ],
  "University of Pennsylvania Perelman SOM": [
    { id:"penn1", label:"Why Penn", prompt:"Why are you applying to the Perelman School of Medicine? What specific aspects of our curriculum, research, or culture appeal to you? (250 words)" },
    { id:"penn2", label:"Meaningful activities", prompt:"Which of your activities do you consider most meaningful and why? How has it prepared you for a career in medicine? (250 words)" },
    { id:"penn3", label:"Adversity", prompt:"Describe a significant challenge you have encountered and how you addressed it. What did this experience teach you about yourself? (250 words)" },
  ],
  "Columbia Vagelos College of P&S": [
    { id:"col1", label:"Why Columbia", prompt:"Why Columbia Vagelos College of Physicians and Surgeons? What do you hope to gain from and contribute to our community? (250 words)" },
    { id:"col2", label:"Defining experience", prompt:"Describe an experience that defined or changed you. How has it influenced your decision to pursue medicine? (250 words)" },
    { id:"col3", label:"Community contribution", prompt:"Columbia places great value on diversity. How will your unique background, identity, or perspective enrich our medical community? (250 words)" },
  ],
  "Washington University in St. Louis SOM": [
    { id:"wustl1", label:"Why WashU", prompt:"Why are you applying to Washington University School of Medicine? Please be specific about what draws you to our program. (250 words)" },
    { id:"wustl2", label:"Meaningful challenge", prompt:"Describe a situation in which you faced a significant challenge. How did you manage it, and what did you learn about yourself? (250 words)" },
    { id:"wustl3", label:"Diversity", prompt:"WashU values diversity in all its forms. How will your unique perspective, background, or experiences contribute to our learning community? (250 words)" },
  ],
  "Duke University School of Medicine": [
    { id:"duke1", label:"Why Duke", prompt:"Why Duke? Please specifically address how Duke's curriculum, research environment, or mission aligns with your goals as a future physician. (250 words)" },
    { id:"duke2", label:"Challenge", prompt:"Describe a significant challenge you have faced and what you learned from this experience. (250 words)" },
    { id:"duke3", label:"Contribution", prompt:"What will you contribute to the Duke medical community and to the field of medicine? (250 words)" },
  ],
  "Mayo Clinic Alix School of Medicine": [
    { id:"mayo1", label:"Why Mayo", prompt:"Why do you want to attend Mayo Clinic Alix School of Medicine? What specifically draws you to our team-based learning model and mission? (300 words)" },
    { id:"mayo2", label:"Teamwork", prompt:"Describe an experience working as part of a team. What role did you play, and what did you learn about collaboration and leadership? (300 words)" },
    { id:"mayo3", label:"Professionalism", prompt:"Describe a time when you observed or experienced a lapse in professionalism in a medical or professional setting. How did you respond? (300 words)" },
  ],
  "Northwestern Feinberg School of Medicine": [
    { id:"nw1", label:"Why Feinberg", prompt:"Why Northwestern Feinberg School of Medicine? What is it about our program, culture, or curriculum that appeals to you specifically? (250 words)" },
    { id:"nw2", label:"Patient care experience", prompt:"Describe a meaningful patient care or clinical experience. What did it teach you about the patient-physician relationship? (250 words)" },
    { id:"nw3", label:"Diversity & equity", prompt:"How have your experiences prepared you to work with diverse patient populations and advance health equity? (250 words)" },
  ],
  "University of Chicago Pritzker SOM": [
    { id:"uchi1", label:"Why Pritzker", prompt:"Why the University of Chicago Pritzker School of Medicine? How do our scholarly concentration, research culture, or mission fit with your goals? (250 words)" },
    { id:"uchi2", label:"Intellectual interest", prompt:"Describe a non-medical intellectual interest or passion. How has it influenced your approach to problem-solving or your perspective on medicine? (250 words)" },
    { id:"uchi3", label:"Defining moment", prompt:"Describe a moment or experience that challenged your assumptions and led to personal or intellectual growth. (250 words)" },
  ],
  "Vanderbilt University School of Medicine": [
    { id:"vandy1", label:"Why Vanderbilt", prompt:"Why Vanderbilt University School of Medicine? What about our community, curriculum, or mission specifically aligns with your goals? (300 words)" },
    { id:"vandy2", label:"Research", prompt:"If you have research experience, describe your most meaningful project. What questions did it raise, and how did it shape your thinking? (300 words — optional)" },
    { id:"vandy3", label:"Diversity", prompt:"How will your background, experiences, or identity contribute to the diversity of the Vanderbilt medical community? (300 words)" },
  ],
  "Icahn School of Medicine at Mount Sinai": [
    { id:"sinai1", label:"Why Mount Sinai", prompt:"Why do you want to attend the Icahn School of Medicine at Mount Sinai? What specifically attracts you to our mission and New York City location? (250 words)" },
    { id:"sinai2", label:"Humanism in medicine", prompt:"Mount Sinai has a strong tradition of humanism. Describe an experience that exemplifies your humanistic approach to patient care or service. (250 words)" },
    { id:"sinai3", label:"Research or scholarly work", prompt:"If applicable, describe your most meaningful research or scholarly experience and what it taught you about inquiry in medicine. (250 words — optional)" },
  ],
  "NYU Grossman School of Medicine": [
    { id:"nyu1", label:"Why NYU", prompt:"Why NYU Grossman School of Medicine? What specific aspects of our program or mission draw you here? (250 words)" },
    { id:"nyu2", label:"Meaningful experience", prompt:"Describe an experience that has most significantly influenced your decision to pursue medicine. (250 words)" },
    { id:"nyu3", label:"Contribution", prompt:"What unique qualities, experiences, or perspectives will you bring to the NYU medical community? (250 words)" },
  ],
  "Cornell Weill Medical College": [
    { id:"wcm1", label:"Why Weill Cornell", prompt:"Why do you want to attend Weill Cornell Medicine? What specific features of our program align with your personal and professional goals? (250 words)" },
    { id:"wcm2", label:"Global health or service", prompt:"Weill Cornell has a strong global health mission. Describe an experience that reflects your commitment to service or global health. (250 words)" },
    { id:"wcm3", label:"Challenge", prompt:"Describe a significant challenge and how it has shaped you as a future physician. (250 words)" },
  ],

  // ── STRONG PRIVATE MD ─────────────────────────────────────────
  "Emory University School of Medicine": [
    { id:"emory1", label:"Why Emory", prompt:"Why Emory University School of Medicine? What specifically draws you to our mission and Atlanta community? (300 words)" },
    { id:"emory2", label:"Leadership", prompt:"Describe a leadership experience. What did you learn about yourself and about leading others? (300 words)" },
    { id:"emory3", label:"Health equity", prompt:"How have your experiences prepared you to address health disparities and serve diverse communities? (300 words)" },
  ],
  "Georgetown University SOM": [
    { id:"gtown1", label:"Why Georgetown", prompt:"Georgetown's Jesuit mission emphasizes cura personalis — care for the whole person. How do your values and experiences reflect this mission? (300 words)" },
    { id:"gtown2", label:"Service to others", prompt:"Describe an experience in which you served others. What did it teach you about the relationship between medicine and social responsibility? (300 words)" },
    { id:"gtown3", label:"Ethical dilemma", prompt:"Describe an ethical dilemma you encountered in a medical, research, or professional setting. How did you approach it, and what did you learn? (300 words)" },
  ],
  "Dartmouth Geisel School of Medicine": [
    { id:"dart1", label:"Why Geisel", prompt:"Why Geisel School of Medicine? How do our community-based mission and rural health focus align with your goals? (250 words)" },
    { id:"dart2", label:"Community engagement", prompt:"Describe a meaningful community service or engagement experience. What did you learn about the relationship between community and health? (250 words)" },
    { id:"dart3", label:"Collaboration", prompt:"Describe an experience collaborating with others from different backgrounds or disciplines. What did it teach you? (250 words)" },
  ],
  "Brown Alpert Medical School": [
    { id:"brown1", label:"Why Brown", prompt:"Why Brown Alpert Medical School? What specifically about our program-based curriculum or community draws you here? (250 words)" },
    { id:"brown2", label:"Primary care commitment", prompt:"Brown emphasizes primary care and community health. Describe an experience that reflects your commitment to these values. (250 words)" },
    { id:"brown3", label:"Meaningful challenge", prompt:"Describe a meaningful challenge or setback you have faced. How did it shape your path to medicine? (250 words)" },
  ],
  "Tufts University School of Medicine": [
    { id:"tufts1", label:"Why Tufts", prompt:"Why Tufts University School of Medicine? What specific aspects of our program or mission appeal to you? (250 words)" },
    { id:"tufts2", label:"Public health or service", prompt:"Tufts has a strong commitment to public health. Describe an experience that reflects your commitment to improving health in communities. (250 words)" },
    { id:"tufts3", label:"Personal statement addendum", prompt:"Is there anything else about your application or background that you would like the Admissions Committee to know? (250 words — optional)" },
  ],
  "Boston University Chobanian & Avedisian SOM": [
    { id:"bu1", label:"Why BU", prompt:"Why Boston University Chobanian & Avedisian School of Medicine? What specifically draws you to our urban health mission and community? (250 words)" },
    { id:"bu2", label:"Underserved experience", prompt:"Describe an experience working with or advocating for underserved populations. What did it teach you about medicine's role in addressing inequality? (250 words)" },
    { id:"bu3", label:"Research or academic interest", prompt:"Describe a research project or academic interest that has significantly shaped your intellectual development. (250 words — optional)" },
  ],
  "Case Western Reserve School of Medicine": [
    { id:"cwru1", label:"Why Case Western", prompt:"Why Case Western Reserve School of Medicine? What specific programs, research opportunities, or culture draw you to our institution? (250 words)" },
    { id:"cwru2", label:"Interprofessional experience", prompt:"Describe an experience working with healthcare professionals outside of medicine. What did you learn about interprofessional collaboration? (250 words)" },
    { id:"cwru3", label:"Diversity contribution", prompt:"How will your background, identity, or experiences contribute to the diversity of the Case Western community? (250 words)" },
  ],
  "University of Rochester School of Medicine": [
    { id:"roch1", label:"Why Rochester", prompt:"Why the University of Rochester School of Medicine? How does our Double Helix curriculum or biopsychosocial model fit with your goals? (250 words)" },
    { id:"roch2", label:"Biopsychosocial experience", prompt:"Describe an experience that illustrates your understanding of the biological, psychological, and social dimensions of health. (250 words)" },
    { id:"roch3", label:"Adversity", prompt:"Describe a significant adversity or challenge you have faced. How did you overcome it, and what did it teach you? (250 words)" },
  ],
  "Tulane University School of Medicine": [
    { id:"tul1", label:"Why Tulane", prompt:"Why Tulane University School of Medicine? What specifically draws you to our program, New Orleans community, or public health mission? (300 words)" },
    { id:"tul2", label:"Community service", prompt:"Describe a meaningful community service experience. How has it shaped your understanding of health and its social determinants? (300 words)" },
    { id:"tul3", label:"Resilience", prompt:"Describe a time you demonstrated resilience in the face of adversity. What did it reveal about your character? (300 words)" },
  ],

  // ── TOP PUBLIC MD ─────────────────────────────────────────────
  "University of Michigan Medical School": [
    { id:"umich1", label:"Why Michigan", prompt:"Why the University of Michigan Medical School? What specific programs, research, or culture draw you to Ann Arbor? (250 words)" },
    { id:"umich2", label:"Leadership & teamwork", prompt:"Describe an experience in which you took on a leadership role in a team setting. What did you learn about yourself and others? (250 words)" },
    { id:"umich3", label:"Diversity", prompt:"How will your background and experiences contribute to the diversity of Michigan's medical community? (250 words)" },
  ],
  "University of Washington School of Medicine": [
    { id:"uw1", label:"Why UW", prompt:"Why the University of Washington School of Medicine? How does our WWAMI regional mission or primary care focus align with your career goals? (250 words)" },
    { id:"uw2", label:"Rural or underserved", prompt:"Describe any experiences you have had in rural, tribal, or underserved communities. How have they shaped your commitment to service? (250 words)" },
    { id:"uw3", label:"Interpersonal challenge", prompt:"Describe a challenging interpersonal experience in a clinical or professional setting. How did you handle it, and what did you learn? (250 words)" },
  ],
  "University of Virginia SOM": [
    { id:"uva1", label:"Why UVA", prompt:"Why the University of Virginia School of Medicine? What specifically draws you to our mission, curriculum, or Charlottesville community? (250 words)" },
    { id:"uva2", label:"Meaningful patient experience", prompt:"Describe a patient care experience that had a significant impact on you. What did it teach you about the practice of medicine? (250 words)" },
    { id:"uva3", label:"Research", prompt:"If you have research experience, describe your most meaningful project and how it has shaped your approach to medicine. (250 words — optional)" },
  ],
  "University of North Carolina SOM": [
    { id:"unc1", label:"Why UNC", prompt:"Why do you want to attend the University of North Carolina School of Medicine? What specifically draws you to our public mission and commitment to North Carolina? (250 words)" },
    { id:"unc2", label:"Service to underserved", prompt:"UNC has a strong commitment to serving underserved communities. Describe an experience that reflects your commitment to this mission. (250 words)" },
    { id:"unc3", label:"Adversity", prompt:"Describe a significant challenge or adversity you have faced. How did it shape you and your path to medicine? (250 words)" },
  ],
  "University of Pittsburgh School of Medicine": [
    { id:"pitt1", label:"Why Pitt", prompt:"Why the University of Pittsburgh School of Medicine? How do our research strengths, clinical training, or Pittsburgh community align with your goals? (250 words)" },
    { id:"pitt2", label:"Research experience", prompt:"If applicable, describe a meaningful research experience. What questions did it raise, and how did it shape your interest in medicine? (250 words — optional)" },
    { id:"pitt3", label:"Significant experience", prompt:"Describe a significant experience, achievement, or challenge that is not already covered in your application. (250 words)" },
  ],
  "University of Colorado SOM": [
    { id:"cu1", label:"Why Colorado", prompt:"Why the University of Colorado School of Medicine? What specifically draws you to our mission, Colorado community, or curriculum? (250 words)" },
    { id:"cu2", label:"Health equity", prompt:"Describe an experience working with diverse or underserved populations. How has it shaped your commitment to health equity? (250 words)" },
    { id:"cu3", label:"Challenge", prompt:"Describe a significant personal or professional challenge you have faced and what you learned from it. (250 words)" },
  ],
  "University of California Los Angeles Geffen SOM": [
    { id:"ucla1", label:"Why UCLA", prompt:"Why the David Geffen School of Medicine at UCLA? What specifically draws you to our research mission, Los Angeles community, or curriculum? (250 words)" },
    { id:"ucla2", label:"Community service", prompt:"Describe a meaningful community service or advocacy experience. How has it shaped your understanding of health and your role as a future physician? (250 words)" },
    { id:"ucla3", label:"Diversity", prompt:"How will your unique background, identity, or experiences contribute to the diversity of the UCLA medical community? (250 words)" },
  ],
  "University of California San Diego SOM": [
    { id:"ucsd1", label:"Why UCSD", prompt:"Why UC San Diego School of Medicine? What about our research environment, curriculum, or community draws you here? (250 words)" },
    { id:"ucsd2", label:"Research", prompt:"Describe a meaningful research experience. What did you investigate, what did you learn, and how did it shape your interest in academic medicine? (250 words — optional)" },
    { id:"ucsd3", label:"Personal statement addendum", prompt:"Is there anything additional about your background or experiences you would like us to know? (250 words — optional)" },
  ],
  "University of California Davis SOM": [
    { id:"ucdavis1", label:"Why UC Davis", prompt:"Why UC Davis School of Medicine? How does our mission to serve the underserved and our Central Valley focus align with your goals? (250 words)" },
    { id:"ucdavis2", label:"Rural or underserved", prompt:"Describe your experience with rural or underserved communities. How has it influenced your understanding of health disparities? (250 words)" },
    { id:"ucdavis3", label:"Diversity", prompt:"How will your background, experiences, or identity contribute to diversity at UC Davis? (250 words)" },
  ],
  "University of Southern California Keck SOM": [
    { id:"usc1", label:"Why Keck", prompt:"Why the Keck School of Medicine of USC? What specifically draws you to our program, Los Angeles community, or research environment? (250 words)" },
    { id:"usc2", label:"Meaningful experience", prompt:"Describe the experience that has most shaped your decision to pursue medicine. What did it teach you about yourself as a future physician? (250 words)" },
    { id:"usc3", label:"Disadvantaged background", prompt:"If you consider yourself from a disadvantaged background, please describe the obstacles you have faced and how they have shaped you. (250 words — optional)" },
  ],
  "Virginia Commonwealth University SOM": [
    { id:"vcu1", label:"Why VCU", prompt:"Why VCU School of Medicine? How does our urban health mission and commitment to underserved populations align with your goals? (250 words)" },
    { id:"vcu2", label:"Health equity experience", prompt:"Describe an experience that shaped your commitment to serving diverse or underserved communities. (250 words)" },
    { id:"vcu3", label:"Challenge", prompt:"Describe a significant challenge you have overcome. What did it teach you about yourself? (250 words)" },
  ],
  "Oregon Health & Science University SOM": [
    { id:"ohsu1", label:"Why OHSU", prompt:"Why OHSU School of Medicine? How do our rural health, primary care, or Pacific Northwest focus align with your goals? (250 words)" },
    { id:"ohsu2", label:"Rural or primary care", prompt:"Describe any experiences you have had in underserved, rural, or primary care settings. What did they teach you about access to care? (250 words)" },
    { id:"ohsu3", label:"Interprofessional collaboration", prompt:"Describe an experience working with members of other health professions. What did you learn about the importance of teamwork in patient care? (250 words)" },
  ],
  "University of Florida COM": [
    { id:"ufl1", label:"Why UF", prompt:"Why the University of Florida College of Medicine? What specifically draws you to our program, research environment, or mission? (250 words)" },
    { id:"ufl2", label:"Patient care experience", prompt:"Describe a patient care experience that reinforced your commitment to medicine. What did it teach you about the doctor-patient relationship? (250 words)" },
    { id:"ufl3", label:"Diversity", prompt:"Describe how your background or experiences will contribute to a diverse learning environment at UF. (250 words)" },
  ],
  "University of Texas Southwestern": [
    { id:"utsw1", label:"Why UT Southwestern", prompt:"Why UT Southwestern Medical Center? What specific research programs, clinical training, or mission draw you to Dallas? (250 words)" },
    { id:"utsw2", label:"Research", prompt:"Describe your most meaningful research experience. What did you investigate and how did it shape your academic interests? (250 words — optional)" },
    { id:"utsw3", label:"Texas commitment", prompt:"UT Southwestern prioritizes training physicians for Texas. Describe your connection to Texas and your commitment to serving its communities. (250 words)" },
  ],
  "Baylor College of Medicine": [
    { id:"bcm1", label:"Why Baylor", prompt:"Why Baylor College of Medicine? What specifically draws you to our research strengths, Houston Medical Center location, or mission? (250 words)" },
    { id:"bcm2", label:"Research experience", prompt:"Describe your most meaningful research experience and how it has prepared you for a career in academic medicine. (300 words)" },
    { id:"bcm3", label:"Community & service", prompt:"Describe an experience demonstrating your commitment to your community. How has it shaped your vision as a future physician? (250 words)" },
  ],
  "University of Texas McGovern": [
    { id:"uth1", label:"Why UTHealth Houston", prompt:"Why McGovern Medical School at UTHealth Houston? What draws you to our program, Houston's diverse community, or Texas Medical Center? (250 words)" },
    { id:"uth2", label:"Texas commitment", prompt:"Describe your connection to Texas and how it has shaped your commitment to serving its diverse patient populations. (250 words)" },
    { id:"uth3", label:"Challenge or adversity", prompt:"Describe a significant challenge you have overcome. What did it reveal about your character and your readiness for medicine? (250 words)" },
  ],
  "Ohio State University COM": [
    { id:"osu1", label:"Why Ohio State", prompt:"Why the Ohio State University College of Medicine? What specifically draws you to our program, Columbus community, or research environment? (300 words)" },
    { id:"osu2", label:"Leadership", prompt:"Describe a leadership experience. What did you learn about yourself, and how will those lessons serve you as a physician? (300 words)" },
    { id:"osu3", label:"Diversity & inclusion", prompt:"How will your background, experiences, or identity contribute to diversity and inclusion at Ohio State? (300 words)" },
  ],
  "Indiana University School of Medicine": [
    { id:"iu1", label:"Why IU", prompt:"Why Indiana University School of Medicine? How does our statewide mission and community-based training align with your goals? (250 words)" },
    { id:"iu2", label:"Community service", prompt:"Describe a meaningful community service or volunteer experience. What did it teach you about health and your responsibility as a future physician? (250 words)" },
    { id:"iu3", label:"Personal background", prompt:"Is there anything about your background, circumstances, or path to medicine that you would like the committee to understand? (250 words — optional)" },
  ],
  "University of Wisconsin SOM": [
    { id:"wisc1", label:"Why Wisconsin", prompt:"Why the University of Wisconsin School of Medicine and Public Health? How do our integration of medicine and public health, or our Wisconsin community, fit with your goals? (250 words)" },
    { id:"wisc2", label:"Rural or underserved", prompt:"Describe any experiences you have had with rural or underserved communities. How have they informed your approach to medicine? (250 words)" },
    { id:"wisc3", label:"Research or scholarly work", prompt:"If applicable, describe a research or scholarly experience that has most influenced your thinking. (250 words — optional)" },
  ],
  "University of Minnesota Medical School": [
    { id:"umn1", label:"Why Minnesota", prompt:"Why the University of Minnesota Medical School? What draws you to our mission, research strengths, or Minnesota community? (250 words)" },
    { id:"umn2", label:"Underserved experience", prompt:"Describe an experience working with underserved or diverse populations. How has it shaped your commitment to equitable care? (250 words)" },
    { id:"umn3", label:"Challenge", prompt:"Describe a challenge or setback you have experienced. How did you respond and what did you learn? (250 words)" },
  ],
  "University of Iowa Carver COM": [
    { id:"iowa1", label:"Why Iowa", prompt:"Why the University of Iowa Carver College of Medicine? What specifically draws you to our rural health mission, research environment, or Iowa community? (250 words)" },
    { id:"iowa2", label:"Rural health commitment", prompt:"Iowa has a strong commitment to rural health. Describe any experiences with rural communities and how they have shaped your goals. (250 words)" },
    { id:"iowa3", label:"Interpersonal experience", prompt:"Describe a meaningful interpersonal experience in a clinical or professional setting that taught you something important about medicine. (250 words)" },
  ],
  "Medical College of Wisconsin": [
    { id:"mcw1", label:"Why MCW", prompt:"Why the Medical College of Wisconsin? What specifically draws you to our research mission, Milwaukee community, or curriculum? (250 words)" },
    { id:"mcw2", label:"Community health", prompt:"MCW is deeply committed to community health. Describe an experience that reflects your commitment to improving health in your community. (250 words)" },
    { id:"mcw3", label:"Disadvantaged or adversity", prompt:"Have you faced any significant adversity or disadvantage in your path to medicine? If so, please describe its impact. (250 words — optional)" },
  ],
  "University of Maryland SOM": [
    { id:"umd1", label:"Why Maryland", prompt:"Why the University of Maryland School of Medicine? What specifically draws you to our Baltimore community, research strengths, or mission? (250 words)" },
    { id:"umd2", label:"Service & community", prompt:"Describe a meaningful service or community engagement experience. How has it shaped your commitment to medicine? (250 words)" },
    { id:"umd3", label:"Unique contribution", prompt:"What unique qualities, experiences, or perspectives will you bring to the University of Maryland medical community? (250 words)" },
  ],
  "Penn State College of Medicine": [
    { id:"psu1", label:"Why Penn State", prompt:"Why Penn State College of Medicine? What draws you to our Hershey community, rural health focus, or research mission? (250 words)" },
    { id:"psu2", label:"Humanistic medicine", prompt:"Penn State is known for its emphasis on humanistic medicine. Describe an experience that reflects your commitment to treating the whole patient. (250 words)" },
    { id:"psu3", label:"Challenge", prompt:"Describe a significant challenge you have faced and how it has prepared you for a career in medicine. (250 words)" },
  ],
  "Wake Forest University SOM": [
    { id:"wf1", label:"Why Wake Forest", prompt:"Why Wake Forest School of Medicine? What specific features of our curriculum, research, or community draw you here? (250 words)" },
    { id:"wf2", label:"Patient care", prompt:"Describe a patient care experience that reinforced your decision to pursue medicine. What did you learn about yourself as a future physician? (250 words)" },
    { id:"wf3", label:"Resilience", prompt:"Describe a time when you showed resilience in the face of difficulty. What did this reveal about your character? (250 words)" },
  ],
  "George Washington University SMHS": [
    { id:"gwu1", label:"Why GWU", prompt:"Why the George Washington University School of Medicine and Health Sciences? What draws you to our urban health mission, DC location, or curriculum? (250 words)" },
    { id:"gwu2", label:"Health policy or advocacy", prompt:"GWU has a strong emphasis on health policy. Describe an experience that reflects your interest in policy, advocacy, or systemic change in medicine. (250 words)" },
    { id:"gwu3", label:"Diversity", prompt:"How will your background or experiences contribute to diversity and inclusion at GWU? (250 words)" },
  ],
  "University of Miami Miller SOM": [
    { id:"um1", label:"Why Miami", prompt:"Why the University of Miami Miller School of Medicine? What specifically draws you to our South Florida community, research strengths, or global health mission? (250 words)" },
    { id:"um2", label:"Global health or diversity", prompt:"Describe an experience that reflects your commitment to serving diverse or global communities. How has it shaped your goals as a physician? (250 words)" },
    { id:"um3", label:"Research", prompt:"If applicable, describe a meaningful research experience and how it has shaped your academic interests. (250 words — optional)" },
  ],
  "Thomas Jefferson Sidney Kimmel SOM": [
    { id:"jeff1", label:"Why Jefferson", prompt:"Why Sidney Kimmel Medical College at Thomas Jefferson University? What draws you to our urban Philadelphia location, clinical training, or mission? (250 words)" },
    { id:"jeff2", label:"Interprofessional care", prompt:"Jefferson has a strong emphasis on interprofessional education. Describe an experience that demonstrates your ability to work in a team-based care environment. (250 words)" },
    { id:"jeff3", label:"Community commitment", prompt:"Describe an experience reflecting your commitment to community health or service. What did it teach you? (250 words)" },
  ],
  "Loyola University Chicago Stritch SOM": [
    { id:"loy1", label:"Why Loyola", prompt:"Why Loyola University Chicago Stritch School of Medicine? How does our Jesuit mission, commitment to service, or Chicago community align with your values? (250 words)" },
    { id:"loy2", label:"Service to others", prompt:"Describe an experience in which you dedicated yourself to serving others. What did it teach you about the intersection of medicine and social justice? (250 words)" },
    { id:"loy3", label:"Personal growth", prompt:"Describe an experience that challenged you and led to significant personal growth. How has it shaped your approach to medicine? (250 words)" },
  ],
  "Rush Medical College": [
    { id:"rush1", label:"Why Rush", prompt:"Why Rush Medical College? What specifically draws you to our urban Chicago mission, clinical training, or research environment? (250 words)" },
    { id:"rush2", label:"Health equity", prompt:"Rush is deeply committed to health equity. Describe an experience that reflects your commitment to reducing health disparities. (250 words)" },
    { id:"rush3", label:"Interprofessional experience", prompt:"Describe an experience working alongside other health professionals. What did you learn about the value of teamwork in patient care? (250 words)" },
  ],

  // ── DO PROGRAMS ───────────────────────────────────────────────
  "Midwestern University AZCOM": [
    { id:"azcom1", label:"Why osteopathic medicine", prompt:"Why do you want to become a Doctor of Osteopathic Medicine rather than an MD? What about the osteopathic philosophy resonates with you? (300 words)" },
    { id:"azcom2", label:"Why AZCOM", prompt:"Why Midwestern University Arizona College of Osteopathic Medicine? What specifically draws you to our program or Glendale community? (250 words)" },
    { id:"azcom3", label:"Patient experience", prompt:"Describe a patient care experience that had a significant impact on you and your decision to pursue medicine. (250 words)" },
  ],
  "Midwestern University CCOM": [
    { id:"ccom1", label:"Why osteopathic medicine", prompt:"Why osteopathic medicine? How has your understanding of the osteopathic philosophy developed through your experiences? (300 words)" },
    { id:"ccom2", label:"Why CCOM", prompt:"Why Chicago College of Osteopathic Medicine? What draws you to our program, curriculum, or Chicago community? (250 words)" },
    { id:"ccom3", label:"Service experience", prompt:"Describe a meaningful service or community health experience. How has it shaped your commitment to primary care or osteopathic medicine? (250 words)" },
  ],
  "PCOM Philadelphia": [
    { id:"pcom1", label:"Why osteopathic medicine", prompt:"Why do you want to pursue a DO degree? What experiences have deepened your understanding of the osteopathic approach to care? (300 words)" },
    { id:"pcom2", label:"Why PCOM", prompt:"Why PCOM? What draws you to our Philadelphia campus, primary care mission, or community? (250 words)" },
    { id:"pcom3", label:"Challenge", prompt:"Describe a significant personal challenge. How did you respond, and how has it prepared you for the demands of medical training? (250 words)" },
  ],
  "PCOM Georgia": [
    { id:"pcomga1", label:"Why osteopathic medicine", prompt:"Why osteopathic medicine? How have your experiences shaped your understanding of the whole-person philosophy of care? (300 words)" },
    { id:"pcomga2", label:"Why PCOM Georgia", prompt:"Why PCOM Georgia? What draws you to our Suwanee campus or Southern community? (250 words)" },
    { id:"pcomga3", label:"Community service", prompt:"Describe a meaningful community service experience and how it has shaped your goals as a future physician. (250 words)" },
  ],
  "A.T. Still University SOMA": [
    { id:"atsu1", label:"Why osteopathic medicine", prompt:"Why osteopathic medicine? How have specific experiences solidified your interest in the osteopathic approach to health? (300 words)" },
    { id:"atsu2", label:"Why ATSU", prompt:"ATSU's mission focuses on underserved populations and whole-person care. How do your experiences align with this mission? (300 words)" },
    { id:"atsu3", label:"Underserved commitment", prompt:"Describe an experience with an underserved community or population. What did you learn about barriers to care? (300 words)" },
  ],
  "Touro University California COM": [
    { id:"touro1", label:"Why osteopathic medicine", prompt:"Why a DO degree? How have your clinical or research experiences shaped your understanding of osteopathic medicine? (250 words)" },
    { id:"touro2", label:"Why Touro", prompt:"Why Touro University California? What draws you to our program, Vallejo community, or mission? (250 words)" },
    { id:"touro3", label:"Health disparities", prompt:"Touro is committed to addressing health disparities. Describe an experience that reflects your commitment to serving underserved communities. (250 words)" },
  ],
  "Lake Erie COM – Erie": [
    { id:"lecom1", label:"Why osteopathic medicine", prompt:"Why do you want to become an osteopathic physician? What has drawn you to the DO philosophy of care? (250 words)" },
    { id:"lecom2", label:"Why LECOM", prompt:"Why LECOM? What specific features of our curriculum, learning pathways, or community draw you here? (250 words)" },
    { id:"lecom3", label:"Professionalism", prompt:"Describe an experience in which you observed or demonstrated professionalism in a challenging situation. What did you learn? (250 words)" },
  ],
  "Nova Southeastern University KPCOM": [
    { id:"nsu1", label:"Why osteopathic medicine", prompt:"Why osteopathic medicine? What experiences have deepened your understanding of the whole-person approach to care? (250 words)" },
    { id:"nsu2", label:"Why NSU", prompt:"Why NSU Kiran C. Patel College of Osteopathic Medicine? What draws you to our Fort Lauderdale community or mission? (250 words)" },
    { id:"nsu3", label:"Cultural competence", prompt:"Describe an experience that has prepared you to provide culturally competent care to diverse patient populations. (250 words)" },
  ],
  "Michigan State University COM": [
    { id:"msucom1", label:"Why osteopathic medicine", prompt:"Why do you want to pursue a DO rather than an MD degree? How have your experiences shaped your interest in osteopathic medicine? (300 words)" },
    { id:"msucom2", label:"Why MSU COM", prompt:"Why MSU College of Osteopathic Medicine? What draws you to our statewide community-based training model? (250 words)" },
    { id:"msucom3", label:"Primary care commitment", prompt:"MSU COM has a strong focus on primary care. Describe your commitment to primary care and serving communities in Michigan. (250 words)" },
  ],
  "Kansas City University COM": [
    { id:"kcu1", label:"Why osteopathic medicine", prompt:"Why osteopathic medicine? Describe how your experiences have deepened your appreciation for the osteopathic philosophy. (250 words)" },
    { id:"kcu2", label:"Why KCU", prompt:"Why Kansas City University College of Osteopathic Medicine? What draws you to our mission, Kansas City community, or curriculum? (250 words)" },
    { id:"kcu3", label:"Service", prompt:"Describe a meaningful service experience. How has it shaped your commitment to the communities you hope to serve as a physician? (250 words)" },
  ],

  // ── DEFAULT FALLBACK ──────────────────────────────────────────
  "default": [
    { id:"d1", label:"Why this school", prompt:"Why are you applying to this medical school? What specifically draws you to our program, mission, or community? (200 words)" },
    { id:"d2", label:"Adversity or challenge", prompt:"Describe a significant challenge or adversity you have faced. How did you respond, and what did it teach you about yourself? (250 words)" },
    { id:"d3", label:"Your contribution", prompt:"How will your unique background, experiences, or perspectives contribute to this school's community and the field of medicine? (200 words)" },
  ],
};

/* ─── HELPERS ───────────────────────────────────────────────── */
function useCountUp(target, active) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active || !target) return;
    let s = null;
    const tick = ts => { if(!s)s=ts; const p=Math.min((ts-s)/1300,1); setV(Math.floor((1-Math.pow(1-p,3))*target)); if(p<1)requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, [target, active]);
  return v;
}
function useInView(ref) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if(e.isIntersecting) setVis(true); }, { threshold:0.1 });
    if(ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return vis;
}
function FadeSection({ children, style }) {
  const ref = useRef();
  const vis = useInView(ref);
  return <div ref={ref} style={{ opacity:vis?1:0, transform:vis?"translateY(0)":"translateY(22px)", transition:"opacity 0.6s ease, transform 0.6s ease", ...style }}>{children}</div>;
}

/* ─── STORY TEXTAREA ────────────────────────────────────────── */
// Defined at module level so it never gets recreated on parent re-renders.
// Manages its own local state for smooth typing; syncs to parent on blur only.
function StoryTextarea({ id, initialValue, onCommit, placeholder, inputStyle, className }) {
  const [val, setVal] = useState(initialValue || "");
  const prevInitial = useRef(initialValue);
  useEffect(() => {
    if (prevInitial.current !== initialValue) {
      setVal(initialValue || "");
      prevInitial.current = initialValue;
    }
  }, [initialValue]);
  const wordCount = val.split(/\s+/).filter(Boolean).length;
  return (
    <div>
      <textarea
        style={{ ...inputStyle, resize:"vertical", minHeight:90, fontSize:13, lineHeight:1.65 }}
        className={className}
        placeholder={placeholder}
        value={val}
        onChange={e => setVal(e.target.value)}
        onBlur={() => onCommit(id, val)}
      />
      <div style={{ fontSize:11, marginTop:5, textAlign:"right", opacity:0.5 }}>{wordCount} words</div>
    </div>
  );
}

/* ─── STORAGE SHIM ──────────────────────────────────────────────
 * window.storage is the Claude artifact API — only available inside
 * claude.ai. On Vercel (and everywhere else), we fall back to
 * localStorage so the full auth + data persistence flow works.
 * ─────────────────────────────────────────────────────────────── */
if (!window.storage) {
  window.storage = {
    get: async (key) => {
      try {
        const val = localStorage.getItem(key);
        return val ? { key, value: val } : null;
      } catch(e) { return null; }
    },
    set: async (key, value) => {
      try {
        localStorage.setItem(key, value);
        return { key, value };
      } catch(e) { return null; }
    },
    delete: async (key) => {
      try {
        localStorage.removeItem(key);
        return { key, deleted: true };
      } catch(e) { return null; }
    },
    list: async (prefix) => {
      try {
        const keys = Object.keys(localStorage)
          .filter(k => !prefix || k.startsWith(prefix));
        return { keys };
      } catch(e) { return { keys: [] }; }
    }
  };
}

/* ─── STORAGE HELPERS ───────────────────────────────────────── */
// User registry (shared — all accounts)
async function loadUsers() {
  try { const r = await window.storage.get("applyst-users"); return r ? JSON.parse(r.value) : {}; } catch(e) { return {}; }
}
async function saveUsers(data) {
  try { await window.storage.set("applyst-users", JSON.stringify(data)); } catch(e) {}
}
// Session (who is currently logged in)
async function loadSession() {
  try { const r = await window.storage.get("applyst-session"); return r ? JSON.parse(r.value) : null; } catch(e) { return null; }
}
async function saveSession(user) {
  try { await window.storage.set("applyst-session", JSON.stringify(user)); } catch(e) {}
}
async function clearSession() {
  try { await window.storage.delete("applyst-session"); } catch(e) {}
}
// Per-user data bundle — all user data in one key for efficiency
function userKey(email) { return `applyst-data:${email}`; }
async function loadUserData(email) {
  try { const r = await window.storage.get(userKey(email)); return r ? JSON.parse(r.value) : {}; } catch(e) { return {}; }
}
async function saveUserData(email, data) {
  try { await window.storage.set(userKey(email), JSON.stringify(data)); } catch(e) {}
}
// Convenience wrappers that merge a field into the user data bundle
async function saveUserField(email, field, value) {
  const data = await loadUserData(email);
  await saveUserData(email, { ...data, [field]: value });
}
// Legacy helpers (kept so existing code paths don't break during transition)
async function saveProfile(data, email) {
  if (email) { await saveUserField(email, "profile", data); return; }
  try { await window.storage.set("applyst-profile", JSON.stringify(data)); } catch(e) {}
}
async function loadProfile(email) {
  if (email) { const d = await loadUserData(email); return d.profile || null; }
  try { const r = await window.storage.get("applyst-profile"); return r ? JSON.parse(r.value) : null; } catch(e) { return null; }
}
async function saveTracker(data, email) {
  if (email) { await saveUserField(email, "tracker", data); return; }
  try { await window.storage.set("applyst-tracker", JSON.stringify(data)); } catch(e) {}
}
async function loadTracker(email) {
  if (email) { const d = await loadUserData(email); return d.tracker || {}; }
  try { const r = await window.storage.get("applyst-tracker"); return r ? JSON.parse(r.value) : {}; } catch(e) { return {}; }
}
async function saveStoryBank(data, email) {
  if (email) { await saveUserField(email, "stories", data); return; }
  try { await window.storage.set("applyst-stories", JSON.stringify(data)); } catch(e) {}
}
async function loadStoryBank(email) {
  if (email) { const d = await loadUserData(email); return d.stories || {}; }
  try { const r = await window.storage.get("applyst-stories"); return r ? JSON.parse(r.value) : {}; } catch(e) { return {}; }
}
async function saveSchoolList(data, email) {
  if (email) { await saveUserField(email, "schoolList", data); return; }
  try { await window.storage.set("applyst-schoollist", JSON.stringify(data)); } catch(e) {}
}
async function loadSchoolList(email) {
  if (email) { const d = await loadUserData(email); return d.schoolList || null; }
  try { const r = await window.storage.get("applyst-schoollist"); return r ? JSON.parse(r.value) : null; } catch(e) { return null; }
}
async function savePaidStatus(val, email) {
  if (email) { await saveUserField(email, "paid", val); return; }
  try { await window.storage.set("applyst-paid", JSON.stringify(val)); } catch(e) {}
}
async function loadPaidStatus(email) {
  if (email) { const d = await loadUserData(email); return d.paid || false; }
  try { const r = await window.storage.get("applyst-paid"); return r ? JSON.parse(r.value) : false; } catch(e) { return false; }
}
async function saveFreeEssayUsed(val, email) {
  if (email) { await saveUserField(email, "freeEssay", val); return; }
  try { await window.storage.set("applyst-free-essay", JSON.stringify(val)); } catch(e) {}
}
async function loadFreeEssayUsed(email) {
  if (email) { const d = await loadUserData(email); return d.freeEssay || false; }
  try { const r = await window.storage.get("applyst-free-essay"); return r ? JSON.parse(r.value) : false; } catch(e) { return false; }
}
// Simple password obfuscation (not real security — client-side only)
function obfuscate(str) { return btoa(unescape(encodeURIComponent(str))); }

/* ─── GRAPHICS ──────────────────────────────────────────────── */
function SchoolListGraphic({ dark, accent }) {
  const rows = [
    { name:"UNC School of Medicine",        tier:"target", gpa:"3.68", mcat:"513", fee:"$75"  },
    { name:"Georgetown University SOM",     tier:"reach",  gpa:"3.72", mcat:"515", fee:"$100" },
    { name:"Ohio State University COM",     tier:"safety", gpa:"3.70", mcat:"511", fee:"$60"  },
    { name:"Indiana University SOM",        tier:"safety", gpa:"3.62", mcat:"509", fee:"$55"  },
  ];
  const tc = { target:{bg:dark?"rgba(91,139,255,0.15)":"rgba(74,108,247,0.08)",text:accent}, reach:{bg:dark?"rgba(220,60,60,0.15)":"rgba(192,57,43,0.08)",text:dark?"#FF7A6A":"#C0392B"}, safety:{bg:dark?"rgba(39,174,96,0.15)":"rgba(39,174,96,0.08)",text:dark?"#5ECBA1":"#27AE60"} };
  return (
    <div style={{ background:dark?"#1E1E1E":"#fff", borderRadius:16, padding:20, boxShadow:dark?"0 24px 64px rgba(0,0,0,0.5)":"0 24px 64px rgba(0,0,0,0.1)", border:`1px solid ${dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)"}`, width:"100%", maxWidth:360 }}>
      <div style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:dark?"#888":"#aaa", marginBottom:14 }}>Your school list</div>
      {rows.map((r,i) => (
        <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 0", borderBottom:i<rows.length-1?`1px solid ${dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.05)"}`:undefined }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:600, color:dark?"#F0F0F0":"#1A1A1A", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{r.name}</div>
            <div style={{ fontSize:11, color:dark?"#666":"#aaa", marginTop:2 }}>GPA {r.gpa} · MCAT {r.mcat}</div>
          </div>
          <span style={{ fontSize:10, fontWeight:700, textTransform:"uppercase", padding:"3px 8px", borderRadius:99, background:tc[r.tier].bg, color:tc[r.tier].text }}>{r.tier}</span>
          <span style={{ fontSize:12, fontWeight:700, color:accent }}>{r.fee}</span>
        </div>
      ))}
    </div>
  );
}
function SavingsGraphic({ dark, accent }) {
  return (
    <div style={{ background:dark?"#1E1E1E":"#fff", borderRadius:16, padding:24, boxShadow:dark?"0 24px 64px rgba(0,0,0,0.5)":"0 24px 64px rgba(0,0,0,0.1)", border:`1px solid ${dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)"}`, width:"100%", maxWidth:340 }}>
      <div style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:dark?"#888":"#aaa", marginBottom:16 }}>Cost comparison</div>
      {[{ label:"Broad applying (28 schools)", cost:2550, pct:100, color:dark?"rgba(255,255,255,0.12)":"rgba(0,0,0,0.1)" },{ label:"Your Applyst list (11 schools)", cost:1105, pct:43, color:accent }].map((r,i) => (
        <div key={i} style={{ marginBottom:i===0?14:0 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
            <span style={{ fontSize:12, color:dark?"#999":"#888" }}>{r.label}</span>
            <span style={{ fontSize:12, fontWeight:700, color:i===1?accent:dark?"#F0F0F0":"#1A1A1A" }}>${r.cost.toLocaleString()}</span>
          </div>
          <div style={{ height:8, borderRadius:99, background:dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)" }}>
            <div style={{ height:"100%", width:`${r.pct}%`, background:r.color, borderRadius:99 }} />
          </div>
        </div>
      ))}
      <div style={{ marginTop:20, padding:"14px 16px", borderRadius:12, background:dark?"rgba(91,139,255,0.1)":"rgba(74,108,247,0.07)", border:`1px solid ${dark?"rgba(91,139,255,0.25)":"rgba(74,108,247,0.2)"}` }}>
        <div style={{ fontSize:11, color:dark?"#888":"#aaa", marginBottom:2 }}>You save</div>
        <div style={{ fontSize:28, fontWeight:800, letterSpacing:"-0.04em", color:accent }}>$1,445</div>
      </div>
    </div>
  );
}
function TierGraphic({ dark, accent }) {
  const tiers = [{ label:"Reach",n:3,desc:"Reach schools — ambitious but real",color:dark?"#FF7A6A":"#C0392B",bg:dark?"rgba(255,100,90,0.1)":"rgba(192,57,43,0.06)" },{ label:"Target",n:6,desc:"Your strongest fits",color:accent,bg:dark?"rgba(91,139,255,0.1)":"rgba(74,108,247,0.07)" },{ label:"Safety",n:4,desc:"Strong fits — you're above the typical range",color:dark?"#5ECBA1":"#27AE60",bg:dark?"rgba(39,174,96,0.1)":"rgba(39,174,96,0.07)" }];
  return (
    <div style={{ background:dark?"#1E1E1E":"#fff", borderRadius:16, padding:24, boxShadow:dark?"0 24px 64px rgba(0,0,0,0.5)":"0 24px 64px rgba(0,0,0,0.1)", border:`1px solid ${dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)"}`, width:"100%", maxWidth:340 }}>
      <div style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:dark?"#888":"#aaa", marginBottom:16 }}>Your breakdown</div>
      {tiers.map(t => (
        <div key={t.label} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 12px", borderRadius:10, background:t.bg, marginBottom:8 }}>
          <div style={{ width:32, height:32, borderRadius:8, background:t.color, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><span style={{ fontSize:14, fontWeight:800, color:"#fff" }}>{t.n}</span></div>
          <div><div style={{ fontSize:13, fontWeight:700, color:t.color }}>{t.label}</div><div style={{ fontSize:11, color:dark?"#777":"#aaa" }}>{t.desc}</div></div>
        </div>
      ))}
    </div>
  );
}

/* ─── MAIN APP ──────────────────────────────────────────────── */
export default function Applystt() {
  const [dark, setDark]       = useState(false);
  const [page, setPage]       = useState("home");
  const [profile, setProfile] = useState({ gpa:"", sgpa:"", mcat:"", cars:"", gpaTrend:"flat", submitTiming:"july", budget:"", specialty:"undecided", urim:false, firstGen:false, state:"", appType:"MD", research:"some", clinical:"some", shadowing:"some", volunteering:"some", extracurriculars:"some", name:"", researchDetails:"", volunteeringDetails:"", extracurricularsDetails:"" });
  const [results,         setResults]         = useState(null);
  const [splitterProfile, setSplitterProfile] = useState('balanced');
  const [listHealth,      setListHealth]      = useState({ warnings:[], counts:{} });
  const [showPaywall, setShowPaywall] = useState(false);
  const [emailCapture, setEmailCapture]   = useState('');
  const [emailCaptured, setEmailCaptured] = useState(false);
  const [generating, setGenerating]   = useState(false);
  const [counted, setCounted]         = useState(false);
  const [tracker, setTracker]         = useState({});
  const [storyBank, setStoryBank]     = useState({});
  const [dataLoaded, setDataLoaded]   = useState(false);
  const [isPaid, setIsPaid]           = useState(false);
  const [freeEssayUsed, setFreeEssayUsed] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  // Lifted UI state — prevents accordion/tab reset on every parent re-render
  const [formStep,    setFormStep]    = useState(1);
  const [formDir,     setFormDir]     = useState(1);
  const [formVisible, setFormVisible] = useState(true);
  const [dashTab, setDashTab]         = useState("overview");
  const [resultsTab, setResultsTab]   = useState("list");
  const [expandedQ, setExpandedQ]     = useState(null); // story bank accordion (results page)
  const [dashExpandedQ, setDashExpandedQ] = useState(null); // not used (dash stories are always open) // { email, name, createdAt }

  // Load session + user data on mount
  useEffect(() => {
    (async () => {
      const session = await loadSession();
      if (session) {
        setCurrentUser(session);
        const email = session.email;
        const [p, t, s, l, paid, feu] = await Promise.all([
          loadProfile(email), loadTracker(email), loadStoryBank(email),
          loadSchoolList(email), loadPaidStatus(email), loadFreeEssayUsed(email)
        ]);
        if (p) setProfile(prev => ({ ...prev, ...p }));
        if (t) setTracker(t);
        if (s) setStoryBank(s);
        if (l) { setResults(l); }
        setIsPaid(!!paid);
        setFreeEssayUsed(!!feu);
      }
      setDataLoaded(true);
    })();
  }, []);

  // Persist tracker + storybank on change (user-scoped if logged in, legacy key if guest)
  useEffect(() => { if (dataLoaded) saveTracker(tracker, currentUser?.email); }, [tracker, dataLoaded]);
  useEffect(() => { if (dataLoaded) saveStoryBank(storyBank, currentUser?.email); }, [storyBank, dataLoaded]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    saveSession(user);
  };
  const handleLogout = () => {
    setCurrentUser(null);
    clearSession();
    setPage("home");
    setResults(null);
    setProfile({ gpa:"", sgpa:"", mcat:"", state:"", appType:"MD", research:"some", clinical:"some", shadowing:"some", volunteering:"some", extracurriculars:"some", name:"", researchDetails:"", volunteeringDetails:"", extracurricularsDetails:"" });
    setTracker({});
    setStoryBank({});
    setIsPaid(false);
    setFreeEssayUsed(false);
  };

  const total = results ? results.reach.length + results.target.length + results.safety.length : 0;
  const trimmedTotal = results?.trimmed ? (results.trimmed.reach?.length||0) + (results.trimmed.target?.length||0) + (results.trimmed.safety?.length||0) : 0;
  const primaryFee = profile.appType === "DO" ? 196 : 170;
  const smartCost  = results ? primaryFee + total * 85 : 0;
  const savings    = Math.max(0, (primaryFee + (total + trimmedTotal) * 85) - smartCost);
  const savingsAnim = useCountUp(savings, counted);
  const totalAnim   = useCountUp(total, counted);

  useEffect(() => { if(page==="results") setTimeout(()=>setCounted(true),400); else setCounted(false); }, [page]);
  useEffect(() => { window.scrollTo(0,0); }, [page]);

  const valid = profile.gpa && profile.mcat &&
    parseFloat(profile.gpa) >= 2.0 && parseFloat(profile.gpa) <= 4.0 &&
    (!profile.sgpa || (parseFloat(profile.sgpa) >= 1.5 && parseFloat(profile.sgpa) <= 4.0)) &&
    parseInt(profile.mcat) >= 472 && parseInt(profile.mcat) <= 528;

  const handleGenerate = () => {
    setGenerating(true);
    const email = currentUser?.email;
    setTimeout(() => {
      const p = { ...profile, gpa:parseFloat(profile.gpa), sgpa:profile.sgpa ? parseFloat(profile.sgpa) : parseFloat(profile.gpa), mcat:parseInt(profile.mcat) };
      const list    = buildList(p);
      const sType   = detectSplitter(p.gpa, p.mcat);
      const health  = analyzeListHealth(list);
      setResults(list);
      setSplitterProfile(sType);
      setListHealth(health);
      saveSchoolList(list, email);
      saveProfile({ gpa:profile.gpa, sgpa:profile.sgpa, mcat:profile.mcat, state:profile.state, appType:profile.appType, research:profile.research, clinical:profile.clinical, shadowing:profile.shadowing, volunteering:profile.volunteering, extracurriculars:profile.extracurriculars, name:profile.name, researchDetails:profile.researchDetails, volunteeringDetails:profile.volunteeringDetails, extracurricularsDetails:profile.extracurricularsDetails }, email);
      setTracker(prev => {
        const next = { ...prev };
        ["reach","target","safety"].forEach(tier => list[tier].forEach(s => { if(!next[s.name]) next[s.name] = { status:"Not Applied", notes:"", tier }; }));
        return next;
      });
      setGenerating(false);
      setPage("results");
    }, 1500);
  };

  /* ── THEME ── */
  const c = dark ? {
    bg:"#111111", bgSub:"#1A1A1A", bgCard:"#1E1E1E", bgHover:"#252525",
    border:"rgba(255,255,255,0.08)", borderStrong:"rgba(255,255,255,0.13)",
    text:"#F0F0F0", textSub:"#888", textMuted:"#555",
    accent:"#5B8BFF", accentBg:"rgba(91,139,255,0.1)", accentBorder:"rgba(91,139,255,0.28)",
    shadow:"0 1px 4px rgba(0,0,0,0.5)", shadowLg:"0 12px 48px rgba(0,0,0,0.5)",
    reach:{ bg:"rgba(255,100,90,0.1)", text:"#FF7A6A", border:"rgba(255,100,90,0.22)" },
    target:{ bg:"rgba(91,139,255,0.1)", text:"#8BA4FF", border:"rgba(91,139,255,0.22)" },
    safety:{ bg:"rgba(72,199,142,0.1)", text:"#5ECBA1", border:"rgba(72,199,142,0.22)" },
  } : {
    bg:"#F8F7F4", bgSub:"#EEECE9", bgCard:"#FFFFFF", bgHover:"#F2F0EC",
    border:"rgba(0,0,0,0.08)", borderStrong:"rgba(0,0,0,0.14)",
    text:"#1A1A1A", textSub:"#6B6B6B", textMuted:"#A0A0A0",
    accent:"#4A6CF7", accentBg:"rgba(74,108,247,0.07)", accentBorder:"rgba(74,108,247,0.22)",
    shadow:"0 1px 3px rgba(0,0,0,0.06)", shadowLg:"0 12px 48px rgba(0,0,0,0.09)",
    reach:{ bg:"rgba(192,57,43,0.06)", text:"#C0392B", border:"rgba(192,57,43,0.2)" },
    target:{ bg:"rgba(74,108,247,0.07)", text:"#4A6CF7", border:"rgba(74,108,247,0.2)" },
    safety:{ bg:"rgba(39,174,96,0.07)", text:"#27AE60", border:"rgba(39,174,96,0.2)" },
  };

  const card = { background:c.bgCard, border:`1px solid ${c.border}`, borderRadius:16, padding:24, boxShadow:c.shadow };
  const btnP = { background:c.accent, color:"#fff", border:"none", borderRadius:10, padding:"14px 30px", fontSize:15, fontWeight:600, fontFamily:"inherit", cursor:"pointer", letterSpacing:"-0.01em", transition:"opacity 0.18s, transform 0.18s", boxShadow:`0 4px 18px ${c.accentBorder}` };
  const btnG = { background:"transparent", color:c.textSub, border:`1px solid ${c.border}`, borderRadius:10, padding:"13px 24px", fontSize:14, fontWeight:500, fontFamily:"inherit", cursor:"pointer", transition:"background 0.15s, color 0.15s" };
  const inp  = { width:"100%", padding:"13px 16px", background:c.bgSub, border:`1px solid ${c.border}`, borderRadius:10, fontSize:15, fontFamily:"inherit", color:c.text, outline:"none", transition:"border-color 0.2s, box-shadow 0.2s" };

  const globalCss = `
    @import url('https://fonts.googleapis.com/css2?family=Epilogue:wght@300;400;500;600;700;800;900&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    html{scroll-behavior:smooth;}
    body{background:${c.bg};-webkit-font-smoothing:antialiased;}
    input::placeholder,textarea::placeholder{color:${c.textMuted};}
    select option{background:${c.bgCard};color:${c.text};}

    /* ── Buttons ── */
    .hov-btn{transition:all 0.2s cubic-bezier(0.34,1.56,0.64,1);}
    .hov-btn:hover{opacity:0.9;transform:translateY(-2px);box-shadow:0 8px 24px rgba(74,108,247,0.3);}
    .hov-btn:active{transform:translateY(0);box-shadow:none;}
    .hov-ghost:hover{background:${c.bgHover};color:${c.text};}
    .hov-ghost:active{transform:scale(0.98);}

    /* ── Rows & cards ── */
    .hov-row{transition:background 0.13s;border-radius:10px;padding:12px 10px;}
    .hov-row:hover{background:${c.bgHover};}
    .hov-card{transition:all 0.2s cubic-bezier(0.34,1.56,0.64,1);}
    .hov-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(0,0,0,0.1);border-color:${c.accent}!important;}
    .hov-card:active{transform:translateY(-1px);}

    /* ── Inputs ── */
    .inp-f{transition:border 0.15s,box-shadow 0.15s;}
    .inp-f:focus{border-color:${c.accent}!important;box-shadow:0 0 0 4px ${c.accentBg}!important;outline:none;}

    /* ── Page transitions ── */
    .fu {animation:fu  0.5s cubic-bezier(0.22,1,0.36,1) both;}
    .fu1{animation:fu  0.5s 0.07s cubic-bezier(0.22,1,0.36,1) both;}
    .fu2{animation:fu  0.5s 0.14s cubic-bezier(0.22,1,0.36,1) both;}
    .fu3{animation:fu  0.5s 0.21s cubic-bezier(0.22,1,0.36,1) both;}
    .fu4{animation:fu  0.5s 0.28s cubic-bezier(0.22,1,0.36,1) both;}
    .fu5{animation:fu  0.5s 0.35s cubic-bezier(0.22,1,0.36,1) both;}
    @keyframes fu{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}

    .sl-in {animation:slIn 0.4s cubic-bezier(0.22,1,0.36,1) both;}
    .sl-out{animation:slOut 0.25s ease both;}
    @keyframes slIn {from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:translateX(0)}}
    @keyframes slOut{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(-32px)}}

    @keyframes heroFade{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes popIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}
    @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes gradShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes checkPop{0%{transform:scale(0)}70%{transform:scale(1.2)}100%{transform:scale(1)}}
    @keyframes countUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

    /* ── Shimmer ── */
    .shimmer{background:linear-gradient(90deg,transparent,${dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)"},transparent);background-size:200% 100%;animation:sh 1.4s infinite;}
    @keyframes sh{from{background-position:-200% 0}to{background-position:200% 0}}

    /* ── Navigation ── */
    .nav-link{background:none;border:none;font-size:14px;color:${c.textSub};cursor:pointer;font-family:inherit;font-weight:500;padding:6px 2px;transition:color 0.15s;position:relative;}
    .nav-link:hover{color:${c.text};}
    .nav-link::after{content:"";position:absolute;bottom:-2px;left:0;width:0;height:2px;background:${c.accent};transition:width 0.2s;}
    .nav-link:hover::after{width:100%;}

    /* ── Chip selections ── */
    .chip-active{animation:chipPop 0.2s cubic-bezier(0.34,1.56,0.64,1);}
    @keyframes chipPop{0%{transform:scale(0.95)}100%{transform:scale(1)}}

    /* ── Gradient text ── */
    .grad-text{background:linear-gradient(135deg,${c.accent},#7C3AED);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}

    /* ── Progress bar ── */
    .prog-bar{height:3px;background:${c.border};border-radius:99px;overflow:hidden;}
    .prog-fill{height:100%;background:linear-gradient(90deg,${c.accent},#7C3AED);border-radius:99px;transition:width 0.5s cubic-bezier(0.22,1,0.36,1);}

    /* ── Glass effect ── */
    .glass{backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);}

    /* ── Score bar animation ── */
    .score-fill{transition:width 1.2s cubic-bezier(0.22,1,0.36,1);}

    /* ── Step indicator ── */
    .step-dot{width:8px;height:8px;border-radius:50%;transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);}
    .step-dot-active{width:24px;border-radius:4px;background:${c.accent};}
    .step-dot-done{background:${c.accent};opacity:0.4;}
    .step-dot-pending{background:${c.border};}
  `;

  const TierPill = ({ tier }) => { const s=c[tier]; return <span style={{ display:"inline-block", padding:"3px 10px", borderRadius:99, fontSize:11, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase", background:s.bg, color:s.text, border:`1px solid ${s.border}` }}>{tier}</span>; };
  const Chip = ({ name, value, checked, onChange, label }) => (
    <label style={{ display:"inline-flex", alignItems:"center", padding:"9px 16px", border:`1px solid ${checked?c.accentBorder:c.border}`, borderRadius:99, cursor:"pointer", fontSize:13, fontWeight:500, color:checked?c.accent:c.textSub, background:checked?c.accentBg:c.bgSub, transition:"all 0.15s", userSelect:"none" }}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} style={{ display:"none" }} />{label}
    </label>
  );
  const Lbl = ({ children }) => <p style={{ fontSize:11, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:c.textMuted, marginBottom:10 }}>{children}</p>;
  
  const Logo = () => (
    <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={() => setPage("home")}>
      <div style={{ width:32, height:32, borderRadius:10, background:`linear-gradient(140deg, #5B7FFE 0%, #3D5FD9 100%)`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:`0 2px 10px rgba(74,108,247,0.40)` }}>
        <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
          <rect x="0" y="0"   width="16" height="3" rx="1.5" fill="white"/>
          <rect x="0" y="5"   width="11" height="3" rx="1.5" fill="white" fillOpacity="0.75"/>
          <rect x="0" y="10"  width="6.5" height="3" rx="1.5" fill="white" fillOpacity="0.5"/>
        </svg>
      </div>
      <span style={{ fontWeight:800, fontSize:17, letterSpacing:"-0.04em" }}>Applyst</span>
    </div>
  );
  const scrollTo = (id) => { const el=document.getElementById(id); if(el) el.scrollIntoView({behavior:"smooth"}); };
  // All CTAs route through auth — if already logged in, go straight to form
  const goToForm = () => setPage(currentUser ? "form" : "auth");

  const Paywall = ({ context = "list" }) => (
    <div style={{ position:"fixed", inset:0, background:dark?"rgba(0,0,0,0.72)":"rgba(150,150,150,0.4)", backdropFilter:"blur(14px)", zIndex:200, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }} onClick={() => setShowPaywall(false)}>
      <div className="fu" style={{ ...card, maxWidth:440, width:"100%", padding:"34px 30px", boxShadow:c.shadowLg, position:"relative" }} onClick={e=>e.stopPropagation()}>
        <button onClick={() => setShowPaywall(false)} style={{ position:"absolute", top:14, right:14, width:28, height:28, borderRadius:8, background:c.bgSub, border:`1px solid ${c.border}`, color:c.textSub, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontFamily:"inherit" }}>×</button>
        <Lbl>Upgrade to Full Access</Lbl>
        <h3 style={{ fontSize:22, fontWeight:800, letterSpacing:"-0.04em", marginBottom:6 }}>
          {context === "essay" ? "You've used your free essay." : "Unlock your full list."}
        </h3>
        <p style={{ fontSize:14, color:c.textSub, lineHeight:1.65, marginBottom:24 }}>
          {context === "essay"
            ? "Your first AI essay is on us. Upgrade to generate unlimited drafts for every school on your list."
            : "One payment. One cycle. Everything you need to apply smart."}
        </p>
        <div style={{ display:"flex", gap:10, marginBottom:22 }}>
          {[{ label:"Free", price:"$0", features:["Top 2 schools per tier","Savings estimate","1 free AI essay"], locked:["Full school list","Unlimited AI essays","Application tracker","Saved profile"] },
            { label:"Full Access", price:"$49", features:["Complete school list","Unlimited AI essays","Application tracker","Saved story bank","Deadline calendar"], locked:[], featured:true }].map(plan => (
            <div key={plan.label} style={{ flex:1, border:`1px solid ${plan.featured?c.accentBorder:c.border}`, borderRadius:12, padding:"18px 16px", background:plan.featured?c.accentBg:c.bgSub }}>
              <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:plan.featured?c.accent:c.textMuted, marginBottom:8 }}>{plan.label}</p>
              <p style={{ fontSize:26, fontWeight:900, letterSpacing:"-0.04em", color:plan.featured?c.accent:c.text, marginBottom:14 }}>{plan.price}</p>
              <div style={{ fontSize:13, color:c.textSub, lineHeight:2 }}>
                {plan.features.map(f=><div key={f}>✓ {f}</div>)}
                {(plan.locked||[]).map(f=><div key={f} style={{ color:c.textMuted }}>✗ {f}</div>)}
              </div>
            </div>
          ))}
        </div>
        <button style={{ ...btnP, width:"100%", marginBottom:9, fontSize:15, padding:15 }} className="hov-btn"
          onClick={() => { setIsPaid(true); savePaidStatus(true, currentUser?.email); setShowPaywall(false); }}>
          Get full access — $49
        </button>

        {/* Email capture — for users who dismiss */}
        {!emailCaptured ? (
          <div style={{ marginTop:16, padding:"14px 16px", borderRadius:12, background:c.bgSub, border:`1px solid ${c.border}` }}>
            <p style={{ fontSize:12, color:c.textSub, marginBottom:10, fontWeight:600 }}>Not ready yet? Save your list and we'll remind you.</p>
            <div style={{ display:"flex", gap:8 }}>
              <input
                className="inp-f"
                type="email"
                placeholder="your@email.com"
                value={emailCapture}
                onChange={e => setEmailCapture(e.target.value)}
                style={{ flex:1, padding:"9px 12px", borderRadius:8, border:`1px solid ${c.border}`, background:c.bgCard, color:c.text, fontSize:13, fontFamily:"inherit", outline:"none" }}
              />
              <button
                onClick={() => { if (emailCapture.includes('@')) { setEmailCaptured(true); try { const saved = JSON.parse(localStorage.getItem('applyst-waitlist') || '[]'); saved.push({ email: emailCapture, date: new Date().toISOString() }); localStorage.setItem('applyst-waitlist', JSON.stringify(saved)); } catch(e) {} } }}
                style={{ ...btnP, padding:"9px 16px", fontSize:13, whiteSpace:"nowrap" }}
                className="hov-btn"
              >Notify me</button>
            </div>
          </div>
        ) : (
          <div style={{ marginTop:16, padding:"12px 16px", borderRadius:12, background:"rgba(39,174,96,0.08)", border:"1px solid rgba(39,174,96,0.2)", textAlign:"center", fontSize:13, color:"#27AE60", fontWeight:600 }}>
            ✓ Got it — we'll reach out when you're ready.
          </div>
        )}

        <button style={{ ...btnG, width:"100%", fontSize:14, padding:13, marginTop:10 }} className="hov-ghost" onClick={() => setShowPaywall(false)}>Stay on free plan</button>
        <p style={{ textAlign:"center", fontSize:11, color:c.textMuted, marginTop:14 }}>One-time · No subscription · One application cycle</p>
      </div>
    </div>
  );

  // User avatar — initials circle
  const UserAvatar = ({ size = 32 }) => {
    const initials = currentUser?.name
      ? currentUser.name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase()
      : currentUser?.email?.[0]?.toUpperCase() || "?";
    return (
      <div style={{ width:size, height:size, borderRadius:"50%", background:c.accent, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.38, fontWeight:700, letterSpacing:"0.02em", flexShrink:0 }}>
        {initials}
      </div>
    );
  };

  const navBackBtn = (label, dest) => (
    <button style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.textSub, display:"flex", alignItems:"center", gap:5, padding:0 }} className="hov-ghost" onClick={() => setPage(dest)}>{label}</button>
  );
  const NavPageLabel = ({ children }) => (
    <span style={{ fontSize:13, fontWeight:600, color:c.textMuted, letterSpacing:"0.01em" }}>{children}</span>
  );
  const NavBar = ({ extras, center, right }) => (
    <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:dark?"rgba(17,17,17,0.92)":"rgba(248,247,244,0.92)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
      <div style={{ display:"flex", alignItems:"center", gap:20, flex:1 }}>
        <Logo />
        {extras && <div style={{ height:18, width:1, background:c.border }} />}
        {extras}
      </div>
      {center && (
        <div style={{ position:"absolute", left:"50%", transform:"translateX(-50%)", display:"flex", alignItems:"center", gap:4 }}>
          {center}
        </div>
      )}
      <div style={{ display:"flex", alignItems:"center", gap:10, flex:1, justifyContent:"flex-end" }}>
        {right}
        <AvatarMenu links={[
          results && { icon:"📋", label:"My school list", action:() => setPage("results") },
          results && { icon:"🗂️", label:"Dashboard", action:() => setPage("dashboard") },
        ].filter(Boolean)} />
      </div>
    </nav>
  );

  /* ── AVATAR DROPDOWN MENU ── */
  const AvatarMenu = ({ links = [] }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
      const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);
    if (!currentUser) return (
      <button style={{ ...btnP, fontSize:13, padding:"9px 16px" }} className="hov-btn" onClick={() => setPage("auth")}>Log in</button>
    );
    const initials = currentUser.name
      ? currentUser.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()
      : currentUser.email[0].toUpperCase();
    return (
      <div ref={ref} style={{ position:"relative" }}>
        <button onClick={() => setOpen(o => !o)}
          style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 10px 6px 6px", borderRadius:99, border:`1px solid ${open ? c.accent : c.border}`, background:open ? c.accentBg : c.bgSub, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}>
          <div style={{ width:28, height:28, borderRadius:"50%", background:c.accent, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, flexShrink:0 }}>
            {initials}
          </div>
          <span style={{ fontSize:13, fontWeight:600, color:c.text, maxWidth:110, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {currentUser.name ? currentUser.name.split(" ")[0] : currentUser.email}
          </span>
          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" style={{ opacity:0.4, transition:"transform 0.2s", transform: open ? "rotate(180deg)" : "rotate(0deg)", flexShrink:0 }}>
            <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        {open && (
          <div style={{ position:"absolute", top:"calc(100% + 8px)", right:0, minWidth:220, background:c.bgCard, border:`1px solid ${c.border}`, borderRadius:14, boxShadow:`0 8px 32px ${dark?"rgba(0,0,0,0.5)":"rgba(0,0,0,0.12)"}`, overflow:"hidden", zIndex:200 }}>
            <div style={{ padding:"14px 16px 12px", borderBottom:`1px solid ${c.border}` }}>
              <div style={{ fontSize:13, fontWeight:700, color:c.text, marginBottom:2 }}>{currentUser.name || "—"}</div>
              <div style={{ fontSize:12, color:c.textMuted }}>{currentUser.email}</div>
              <div style={{ marginTop:8 }}>
                {isPaid
                  ? <span style={{ fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:99, background:c.accentBg, color:c.accent, border:`1px solid ${c.accentBorder}` }}>✓ Full Access</span>
                  : <span style={{ fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:99, background:c.bgSub, color:c.textMuted, border:`1px solid ${c.border}` }}>Free Plan</span>
                }
              </div>
            </div>
            <div style={{ padding:"6px 0" }}>
              {links.map((lnk, i) => (
                <button key={i} onClick={() => { lnk.action(); setOpen(false); }}
                  style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 16px", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.text, textAlign:"left" }}
                  onMouseEnter={e => e.currentTarget.style.background = c.bgSub}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  <span style={{ fontSize:15, opacity:0.7 }}>{lnk.icon}</span>
                  {lnk.label}
                </button>
              ))}
            </div>
            <div style={{ borderTop:`1px solid ${c.border}`, padding:"6px 0" }}>
              <button onClick={() => { handleLogout(); setOpen(false); }}
                style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 16px", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:"#DC2626", textAlign:"left" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.06)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}>
                <span style={{ fontSize:15 }}>🚪</span>
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     HOME PAGE
  ══════════════════════════════════════════════════════════════ */
  /* ── AUTH PAGE ── */
  if (page === "auth") {
    const AuthPage = () => {
      const [mode, setMode]         = useState("login");
      const [name, setName]         = useState("");
      const [email, setEmail]       = useState("");
      const [password, setPassword] = useState("");
      const [error, setError]       = useState("");
      const [loading, setLoading]   = useState(false);
      const [showPass, setShowPass] = useState(false);

      const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

      const handleSubmit = async () => {
        setError(""); setLoading(true);
        if (!validateEmail(email)) { setError("Please enter a valid email address."); setLoading(false); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters."); setLoading(false); return; }
        if (mode === "signup" && !name.trim()) { setError("Please enter your name."); setLoading(false); return; }
        const users = await loadUsers();
        if (mode === "signup") {
          if (users[email]) { setError("An account with this email already exists."); setLoading(false); return; }
          const newUser = { email, name: name.trim(), createdAt: new Date().toISOString(), passwordHash: obfuscate(password) };
          users[email] = newUser;
          await saveUsers(users);
          const session = { email, name: name.trim(), createdAt: newUser.createdAt };
          handleLogin(session);
          setPage("onboarding");
        } else {
          const user = users[email];
          if (!user) { setError("No account found with this email."); setLoading(false); return; }
          if (user.passwordHash !== obfuscate(password)) { setError("Incorrect password."); setLoading(false); return; }
          const [p, t, s, l, paid, feu] = await Promise.all([
            loadProfile(email), loadTracker(email), loadStoryBank(email),
            loadSchoolList(email), loadPaidStatus(email), loadFreeEssayUsed(email)
          ]);
          if (p) setProfile(prev => ({ ...prev, ...p }));
          if (t) setTracker(t);
          if (s) setStoryBank(s);
          if (l) setResults(l);
          setIsPaid(!!paid);
          setFreeEssayUsed(!!feu);
          const session = { email, name: user.name, createdAt: user.createdAt };
          handleLogin(session);
          setPage(l ? "results" : "form");
        }
        setLoading(false);
      };

      const inp = { width:"100%", padding:"14px 16px", fontSize:15, fontFamily:"inherit",
        borderRadius:12, border:`1px solid ${c.border}`, background:c.bgSub,
        color:c.text, outline:"none", boxSizing:"border-box", transition:"all 0.15s" };

      return (
        <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", minHeight:"100vh",
          display:"grid", gridTemplateColumns:"1fr 1fr", background:c.bg }}>
          <style>{globalCss}</style>

          {/* ── LEFT PANEL — brand story ── */}
          <div style={{ position:"relative", background:"linear-gradient(145deg,#1B2E5E 0%,#0F1D3D 50%,#1B2E5E 100%)",
            display:"flex", flexDirection:"column", justifyContent:"space-between", padding:"48px 52px", overflow:"hidden" }}>

            {/* Ambient orbs */}
            <div style={{ position:"absolute", top:-80, left:-80, width:320, height:320, borderRadius:"50%",
              background:"radial-gradient(circle,rgba(74,108,247,0.25) 0%,transparent 70%)", pointerEvents:"none" }} />
            <div style={{ position:"absolute", bottom:40, right:-60, width:260, height:260, borderRadius:"50%",
              background:"radial-gradient(circle,rgba(124,58,237,0.2) 0%,transparent 70%)", pointerEvents:"none" }} />
            <div style={{ position:"absolute", top:"40%", right:30, width:180, height:180, borderRadius:"50%",
              background:"radial-gradient(circle,rgba(74,108,247,0.15) 0%,transparent 70%)", pointerEvents:"none" }} />

            {/* Logo */}
            <div style={{ display:"flex", alignItems:"center", gap:10, position:"relative", zIndex:1 }}>
              <div style={{ width:34, height:34, borderRadius:10, background:"#4A6CF7",
                display:"flex", alignItems:"center", justifyContent:"center" }}>
                <svg width="14" height="14" viewBox="0 0 13 13" fill="none">
                  <path d="M2 6.5h9M7 2l4.5 4.5L7 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span style={{ fontWeight:800, fontSize:18, color:"white", letterSpacing:"-0.03em" }}>Applyst</span>
            </div>

            {/* Center content */}
            <div style={{ position:"relative", zIndex:1 }}>
              <div style={{ fontSize:11, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase",
                color:"rgba(74,108,247,0.9)", marginBottom:20 }}>Built for premeds</div>
              <h2 style={{ fontSize:"clamp(28px,3.5vw,44px)", fontWeight:900, lineHeight:1.1,
                letterSpacing:"-0.04em", color:"white", marginBottom:20 }}>
                Your school list,<br />
                <span style={{ background:"linear-gradient(135deg,#7C9BFF,#A78BFA)", WebkitBackgroundClip:"text",
                  WebkitTextFillColor:"transparent", backgroundClip:"text" }}>built from the data.</span>
              </h2>
              <p style={{ fontSize:15, color:"rgba(255,255,255,0.6)", lineHeight:1.75, maxWidth:340, marginBottom:40 }}>
                115 schools. 10 scoring layers. A personalized Reach / Target / Safety breakdown in 2 minutes.
              </p>

              {/* Floating stat cards */}
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {[
                  { n:"$1,400", label:"average wasted on bad-fit schools", icon:"💸" },
                  { n:"50,000+", label:"premed applicants competing each cycle", icon:"🎯" },
                  { n:"2 min",  label:"to build your personalized list", icon:"⚡" },
                ].map(({ n, label, icon }) => (
                  <div key={n} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 16px",
                    borderRadius:12, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)" }}>
                    <span style={{ fontSize:20 }}>{icon}</span>
                    <div>
                      <div style={{ fontSize:16, fontWeight:800, color:"white", lineHeight:1 }}>{n}</div>
                      <div style={{ fontSize:12, color:"rgba(255,255,255,0.5)", marginTop:3 }}>{label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom testimonial */}
            <div style={{ position:"relative", zIndex:1, padding:"18px 20px",
              borderRadius:14, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)" }}>
              <p style={{ fontSize:13, color:"rgba(255,255,255,0.7)", lineHeight:1.6, marginBottom:10 }}>
                "Applyst cut my list from 30 to 13. I got into my top target and saved $1,500."
              </p>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:28, height:28, borderRadius:"50%", background:"#4A6CF7",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"white" }}>S</div>
                <div>
                  <div style={{ fontSize:12, fontWeight:700, color:"white" }}>Sarah K.</div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>Accepted to UNC SOM</div>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT PANEL — form ── */}
          <div style={{ display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center",
            padding:"48px 52px", position:"relative" }}>

            {/* Back to home */}
            <button onClick={() => setPage("home")} style={{ position:"absolute", top:28, left:32,
              background:"none", border:"none", fontSize:13, fontWeight:600, color:c.textMuted,
              cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", gap:6,
              padding:"6px 10px", borderRadius:8, transition:"all 0.15s" }}
              onMouseEnter={e=>e.currentTarget.style.color=c.text}
              onMouseLeave={e=>e.currentTarget.style.color=c.textMuted}>
              ← Home
            </button>

            <div className="fu" style={{ width:"100%", maxWidth:400 }}>
              {/* Mode toggle */}
              <div style={{ display:"flex", background:c.bgSub, borderRadius:14, padding:3, marginBottom:36, border:`1px solid ${c.border}` }}>
                {["login","signup"].map(m => (
                  <button key={m} onClick={() => { setMode(m); setError(""); }}
                    style={{ flex:1, padding:"11px 0", fontSize:14, fontWeight:600, fontFamily:"inherit",
                      border:"none", cursor:"pointer", borderRadius:11, transition:"all 0.2s",
                      background:mode===m?c.bgCard:"transparent",
                      color:mode===m?c.text:c.textMuted,
                      boxShadow:mode===m?`0 2px 8px rgba(0,0,0,0.08)`:"none" }}>
                    {m === "login" ? "Log in" : "Create account"}
                  </button>
                ))}
              </div>

              <h2 className="fu" style={{ fontSize:28, fontWeight:900, letterSpacing:"-0.04em", marginBottom:6, color:c.text }}>
                {mode === "login" ? "Welcome back." : "Let's get started."}
              </h2>
              <p className="fu1" style={{ fontSize:14, color:c.textSub, lineHeight:1.65, marginBottom:28 }}>
                {mode === "login"
                  ? "Log in to access your school list, essays, and tracker."
                  : "Free to start. Your data stays private and on your device."}
              </p>

              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {mode === "signup" && (
                  <div className="fu2">
                    <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase",
                      color:c.textMuted, display:"block", marginBottom:7 }}>Your name</label>
                    <input className="inp-f" style={inp} type="text" placeholder="First and last"
                      value={name} onChange={e => setName(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleSubmit()} />
                  </div>
                )}
                <div className={mode === "signup" ? "fu3" : "fu2"}>
                  <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase",
                    color:c.textMuted, display:"block", marginBottom:7 }}>Email address</label>
                  <input className="inp-f" style={inp} type="email" placeholder="you@email.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSubmit()} />
                </div>
                <div className={mode === "signup" ? "fu4" : "fu3"}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
                    <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:c.textMuted }}>Password</label>
                    {mode === "login" && <button style={{ fontSize:12, color:c.accent, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontWeight:600 }}>Forgot?</button>}
                  </div>
                  <div style={{ position:"relative" }}>
                    <input className="inp-f" style={{ ...inp, paddingRight:44 }}
                      type={showPass ? "text" : "password"} placeholder="6+ characters"
                      value={password} onChange={e => setPassword(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleSubmit()} />
                    <button onClick={() => setShowPass(p => !p)}
                      style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)",
                        background:"none", border:"none", cursor:"pointer", fontSize:14, color:c.textMuted,
                        fontFamily:"inherit", padding:0 }}>
                      {showPass ? "🙈" : "👁"}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="fu" style={{ marginTop:16, padding:"12px 14px", borderRadius:10,
                  background:"rgba(220,38,38,0.06)", border:"1px solid rgba(220,38,38,0.2)",
                  fontSize:13, color:"#DC2626", display:"flex", gap:8, alignItems:"center" }}>
                  <span>⚠</span> {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="hov-btn"
                style={{ ...btnP, width:"100%", fontSize:16, padding:"15px 0", marginTop:24,
                  position:"relative", overflow:"hidden",
                  background: loading ? c.accentBorder : `linear-gradient(135deg, ${c.accent}, #5B6CF7)`,
                  opacity: loading ? 0.8 : 1 }}>
                {loading ? (
                  <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                    <span style={{ width:16, height:16, border:"2px solid rgba(255,255,255,0.4)",
                      borderTopColor:"white", borderRadius:"50%", animation:"spin 0.8s linear infinite", display:"inline-block" }} />
                    {mode === "login" ? "Signing in…" : "Creating account…"}
                  </span>
                ) : (
                  mode === "login" ? "Log in →" : "Create free account →"
                )}
              </button>

              <p style={{ textAlign:"center", fontSize:13, color:c.textMuted, marginTop:20 }}>
                {mode === "login"
                  ? <span>New here? <span onClick={() => { setMode("signup"); setError(""); }} style={{ color:c.accent, cursor:"pointer", fontWeight:600 }}>Create a free account →</span></span>
                  : <span>Already have an account? <span onClick={() => { setMode("login"); setError(""); }} style={{ color:c.accent, cursor:"pointer", fontWeight:600 }}>Log in →</span></span>
                }
              </p>

              <p style={{ textAlign:"center", fontSize:11, color:c.textMuted, marginTop:16, lineHeight:1.6 }}>
                By creating an account you agree to our{" "}
                <span onClick={() => setPage("terms")} style={{ color:c.accent, cursor:"pointer" }}>Terms</span>
                {" "}and{" "}
                <span onClick={() => setPage("privacy")} style={{ color:c.accent, cursor:"pointer" }}>Privacy Policy</span>.
              </p>
            </div>
          </div>
        </div>
      );
    };
    return <AuthPage />;
  }

 if (page === "onboarding") {
    if (!currentUser) { setTimeout(() => setPage("auth"), 0); return null; }
    const firstName = currentUser.name ? currentUser.name.split(" ")[0] : "there";

    const slides = [
      {
        bg: "linear-gradient(145deg,#1B2E5E 0%,#0F1D3D 100%)",
        accent: "#7C9BFF",
        orb1: "rgba(74,108,247,0.3)",
        orb2: "rgba(124,58,237,0.2)",
        emoji: "🎯",
        tag: "Step 1 of 3",
        title: `Hey ${firstName}, here's what we built for you.`,
        body: "Applyst scores your GPA, MCAT, research, and state residency against 115+ medical schools — MD and DO — and builds a tiered Reach / Target / Safety list that actually reflects where you stand.",
        stat: { n: "115+", label: "schools scored in real time" },
        visual: [
          { name: "UNC School of Medicine", tier: "target", color: "#4A6CF7" },
          { name: "Georgetown University SOM", tier: "reach", color: "#C0392B" },
          { name: "Ohio State University COM", tier: "safety", color: "#27AE60" },
        ],
      },
      {
        bg: "linear-gradient(145deg,#1a0a2e 0%,#2d1458 100%)",
        accent: "#A78BFA",
        orb1: "rgba(124,58,237,0.3)",
        orb2: "rgba(74,108,247,0.2)",
        emoji: "✍️",
        tag: "Step 2 of 3",
        title: "Your secondary essays, written for every school.",
        body: "Fill in your story bank once — your defining moments, your why medicine, your clinical experiences. Our AI generates personalized drafts for each school's specific prompts. No blank pages.",
        stat: { n: "60+", label: "school-specific prompts covered" },
        visual: null,
      },
      {
        bg: "linear-gradient(145deg,#0a1f0a 0%,#0d2d0d 100%)",
        accent: "#4ADE80",
        orb1: "rgba(39,174,96,0.3)",
        orb2: "rgba(74,108,247,0.15)",
        emoji: "📊",
        tag: "Step 3 of 3",
        title: "Track every application, every stage.",
        body: "From primary submission to acceptance — see where every school stands, what's pending, and how much you're saving versus the average applicant. Your command center for the whole cycle.",
        stat: { n: "$1,445", label: "average savings per applicant" },
        visual: null,
      },
    ];

    const OnboardingPage = () => {
      const [step, setStep]       = useState(0);
      const [leaving, setLeaving] = useState(false);
      const slide = slides[step];
      const isLast = step === slides.length - 1;

      const advance = () => {
        if (leaving) return;
        if (isLast) { goToForm(); return; }
        setLeaving(true);
        setTimeout(() => { setStep(s => s + 1); setLeaving(false); }, 280);
      };

      const tierColor = { target:"#4A6CF7", reach:"#C0392B", safety:"#27AE60" };

      return (
        <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif",
          minHeight:"100vh", background: slide.bg,
          display:"flex", flexDirection:"column",
          transition:"background 0.6s ease", overflow:"hidden", position:"relative" }}>
          <style>{globalCss}</style>

          {/* Ambient orbs */}
          <div style={{ position:"absolute", top:-100, left:-100, width:400, height:400,
            borderRadius:"50%", background:`radial-gradient(circle,${slide.orb1} 0%,transparent 70%)`,
            pointerEvents:"none", transition:"background 0.6s" }} />
          <div style={{ position:"absolute", bottom:-50, right:-80, width:350, height:350,
            borderRadius:"50%", background:`radial-gradient(circle,${slide.orb2} 0%,transparent 70%)`,
            pointerEvents:"none", transition:"background 0.6s" }} />

          {/* Top bar */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
            padding:"24px 40px", position:"relative", zIndex:10 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:30, height:30, borderRadius:9, background:"#4A6CF7",
                display:"flex", alignItems:"center", justifyContent:"center" }}>
                <svg width="12" height="12" viewBox="0 0 13 13" fill="none">
                  <path d="M2 6.5h9M7 2l4.5 4.5L7 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span style={{ fontWeight:800, fontSize:16, color:"white", letterSpacing:"-0.02em" }}>Applyst</span>
            </div>

            {/* Step dots */}
            <div style={{ display:"flex", gap:6, alignItems:"center" }}>
              {slides.map((_, i) => (
                <div key={i} className={`step-dot ${i===step?"step-dot-active":i<step?"step-dot-done":"step-dot-pending"}`}
                  style={{ cursor:"pointer" }} onClick={() => !leaving && i < step && setStep(i)} />
              ))}
            </div>

            <button onClick={() => goToForm()}
              style={{ fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.5)",
                background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)",
                borderRadius:99, padding:"7px 16px", cursor:"pointer", fontFamily:"inherit",
                transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.color="white"; e.currentTarget.style.background="rgba(255,255,255,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.5)"; e.currentTarget.style.background="rgba(255,255,255,0.08)"; }}>
              Skip →
            </button>
          </div>

          {/* Enhanced progress + step indicator */}
        <div style={{ background:c.bg, borderBottom:`1px solid ${c.border}`, padding:"12px 40px" }}>
          <div style={{ maxWidth:680, margin:"0 auto", display:"flex", alignItems:"center", gap:16 }}>
            {/* Step dots */}
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              {[1,2].map(n => (
                <React.Fragment key={n}>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <div style={{ width:24, height:24, borderRadius:"50%", display:"flex",
                      alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700,
                      background: formStep > n ? c.accent : formStep === n ? c.accent : c.border,
                      color: formStep >= n ? "white" : c.textMuted,
                      transition:"all 0.3s", flexShrink:0 }}>
                      {formStep > n ? "✓" : n}
                    </div>
                    <span style={{ fontSize:12, fontWeight:600,
                      color: formStep >= n ? c.text : c.textMuted, whiteSpace:"nowrap" }}>
                      {n === 1 ? "Your numbers" : "Your background"}
                    </span>
                  </div>
                  {n < 2 && (
                    <div style={{ flex:1, height:2, borderRadius:99, minWidth:40,
                      background: formStep > n ? c.accent : c.border, transition:"background 0.5s" }} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

          {/* Main content */}
          <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center",
            padding:"40px", position:"relative", zIndex:10 }}>

            <div key={step} className={leaving ? "sl-out" : "sl-in"}
              style={{ maxWidth:960, width:"100%", display:"grid",
                gridTemplateColumns: slide.visual ? "1fr 1fr" : "1fr",
                gap:72, alignItems:"center" }}>

              {/* Text side */}
              <div>
                <div style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"6px 14px",
                  borderRadius:99, background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.15)",
                  marginBottom:24 }}>
                  <span style={{ fontSize:11, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase",
                    color:"rgba(255,255,255,0.6)" }}>{slide.tag}</span>
                </div>

                <h1 style={{ fontSize:"clamp(28px,4vw,52px)", fontWeight:900, lineHeight:1.1,
                  letterSpacing:"-0.04em", color:"white", marginBottom:20 }}>
                  {step === 0 ? (
                    <>Hey <span style={{ color:slide.accent }}>{firstName}</span>,<br />
                    here{"'"}s what we built for you.</>
                  ) : slide.title}
                </h1>

                <p style={{ fontSize:17, color:"rgba(255,255,255,0.65)", lineHeight:1.75,
                  marginBottom:40, maxWidth:480 }}>
                  {slide.body}
                </p>

                {/* Stat callout */}
                <div style={{ display:"inline-flex", alignItems:"baseline", gap:12, padding:"18px 24px",
                  borderRadius:14, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)",
                  marginBottom:40 }}>
                  <span style={{ fontSize:36, fontWeight:900, color:slide.accent, letterSpacing:"-0.04em" }}>
                    {slide.stat.n}
                  </span>
                  <span style={{ fontSize:14, color:"rgba(255,255,255,0.5)" }}>{slide.stat.label}</span>
                </div>

                {/* CTA */}
                <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                  <button onClick={advance}
                    style={{ padding:"16px 40px", fontSize:16, fontWeight:700, fontFamily:"inherit",
                      background:slide.accent, color:"#0a0a1a", border:"none", borderRadius:14,
                      cursor:"pointer", transition:"all 0.2s cubic-bezier(0.34,1.56,0.64,1)",
                      boxShadow:`0 8px 32px ${slide.accent}40`, letterSpacing:"-0.01em" }}
                    onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px) scale(1.02)"; e.currentTarget.style.boxShadow=`0 12px 40px ${slide.accent}60`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=`0 8px 32px ${slide.accent}40`; }}>
                    {isLast ? "I\'m ready — let\'s go →" : "Next →"}
                  </button>
                  <span style={{ fontSize:13, color:"rgba(255,255,255,0.3)" }}>
                    {step + 1} / {slides.length}
                  </span>
                </div>
              </div>

              {/* Visual side — only slide 0 */}
              {slide.visual && (
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {slide.visual.map(({ name, tier, color }) => (
                    <div key={name} style={{ padding:"18px 20px", borderRadius:14,
                      background:"rgba(255,255,255,0.06)", border:`1px solid ${color}30`,
                      display:"flex", alignItems:"center", justifyContent:"space-between",
                      transition:"all 0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,0.1)"}
                      onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,0.06)"}>
                      <div>
                        <div style={{ fontSize:14, fontWeight:700, color:"white", marginBottom:3 }}>{name}</div>
                        <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)" }}>AI-scored for your profile</div>
                      </div>
                      <div style={{ padding:"5px 12px", borderRadius:99, background:`${color}22`,
                        border:`1px solid ${color}44`, fontSize:11, fontWeight:700,
                        textTransform:"uppercase", letterSpacing:"0.06em", color }}>
                        {tier}
                      </div>
                    </div>
                  ))}
                  <div style={{ padding:"14px 18px", borderRadius:12,
                    background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.06)",
                    fontSize:12, color:"rgba(255,255,255,0.3)", textAlign:"center" }}>
                    + {112} more schools analyzed for you
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom skip */}
          <div style={{ textAlign:"center", padding:"0 40px 32px", position:"relative", zIndex:10 }}>
            <button onClick={() => goToForm()}
              style={{ fontSize:13, color:"rgba(255,255,255,0.3)", background:"none", border:"none",
                cursor:"pointer", fontFamily:"inherit" }}>
              Already know the drill? Jump straight to my profile →
            </button>
          </div>
        </div>
      );
    };
    return <OnboardingPage />;
  }

 if (page === "form") {
    if (!currentUser) { setTimeout(() => setPage("auth"), 0); return null; }

    // goFormStep lives here so it closes over parent state — no remount bug
    const goFormStep = (next) => {
      const d = next > formStep ? 1 : -1;
      setFormDir(d);
      setFormVisible(false);
      setTimeout(() => { setFormStep(next); setFormVisible(true); }, 220);
    };

    const step1Valid = profile.gpa && profile.mcat;
    const step2Valid = valid;

    const stepRailJSX = (
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"center", marginBottom:36, gap:0 }}>
        {[{ n:1, label:"Your Stats" }, { n:2, label:"Your Experience" }].map(({ n, label }, i) => {
          const done   = n < formStep;
          const active = n === formStep;
          return (
            <React.Fragment key={n}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6, cursor: done ? "pointer" : "default" }}
                onClick={() => done && goFormStep(n)}>
                <div style={{
                  width:28, height:28, borderRadius:"50%",
                  background: (done || active) ? c.accent : c.bgSub,
                  border: active ? ("3px solid " + c.accent) : ("2px solid " + (done ? c.accent : c.border)),
                  display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"all 0.3s cubic-bezier(.4,0,.2,1)",
                  boxShadow: active ? ("0 0 0 4px " + c.accentBg) : "none",
                  flexShrink:0,
                }}>
                  {done
                    ? <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    : <span style={{ fontSize:11, fontWeight:700, color: active ? "white" : c.textMuted }}>{n}</span>
                  }
                </div>
                <span style={{ fontSize:11, fontWeight:600, color: active ? c.accent : done ? c.text : c.textMuted, letterSpacing:"0.01em", whiteSpace:"nowrap", transition:"color 0.2s" }}>{label}</span>
              </div>
              {i === 0 && (
                <div style={{ width:72, height:2, margin:"13px 6px 0", borderRadius:99, background: formStep > 1 ? c.accent : c.border, transition:"background 0.4s ease", flexShrink:0 }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );

    const slideStyle = {
      opacity: formVisible ? 1 : 0,
      transform: formVisible ? "translateX(0)" : (formDir > 0 ? "translateX(-24px)" : "translateX(24px)"),
      transition: formVisible ? "opacity 0.22s ease, transform 0.22s ease" : "none",
    };

    return (
      <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh", transition:"background 0.3s,color 0.3s" }}>
        <style>{globalCss}</style>
        <style>{`
          @keyframes slideInRight  { from { opacity:0; transform:translateX(40px)  } to { opacity:1; transform:translateX(0) } }
          @keyframes slideInLeft   { from { opacity:0; transform:translateX(-40px) } to { opacity:1; transform:translateX(0) } }
          @keyframes slideOutLeft  { from { opacity:1; transform:translateX(0) }     to { opacity:0; transform:translateX(-40px) } }
          @keyframes slideOutRight { from { opacity:1; transform:translateX(0) }     to { opacity:0; transform:translateX(40px) } }
        `}</style>
        <NavBar
          extras={
            formStep === 1
              ? <button style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.textSub, display:"flex", alignItems:"center", gap:5, padding:0 }} className="hov-ghost" onClick={() => setPage("home")}>← Home</button>
              : <button style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.textSub, display:"flex", alignItems:"center", gap:5, padding:0 }} className="hov-ghost" onClick={() => goFormStep(1)}>← Back</button>
          }
          center={<NavPageLabel>Step {formStep} of 2</NavPageLabel>}
          right={results ? <button style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.accent, padding:0 }} onClick={() => setPage("results")}>View my list →</button> : null}
        />

        {/* Progress bar */}
        <div style={{ height:4, background:c.border, overflow:"hidden" }}>
          <div style={{ height:"100%", width: formStep === 1 ? "50%" : "100%", background:"linear-gradient(90deg, " + c.accent + ", #7B9FFF)", borderRadius:99, transition:"width 0.5s cubic-bezier(.4,0,.2,1)" }} />
        </div>

        <div style={{ maxWidth:560, margin:"0 auto", padding:"40px 24px 80px", overflow:"hidden" }}>
          {stepRailJSX}

          <div style={slideStyle}>

            {/* ── STEP 1: STATS ── */}
            {formStep === 1 && (
              <div>
                <div style={{ marginBottom:28 }}>
                  <h2 style={{ fontSize:26, fontWeight:800, letterSpacing:"-0.04em", marginBottom:8 }}>Your academic profile</h2>
                  <p style={{ fontSize:14, color:c.textSub, lineHeight:1.65 }}>GPA, MCAT, and residency are the primary filters schools use. We need these to run the algorithm.</p>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

                  <div style={card}>
                    <Lbl>Your name (optional)</Lbl>
                    <input style={inp} className="inp-f" placeholder="e.g. Alex" value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))} />
                  </div>

                  <div style={card}>
                    <Lbl>Application type</Lbl>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {["MD","DO","Both"].map(v=><Chip key={v} name="appType" value={v} label={`${v} Programs`} checked={profile.appType===v} onChange={e=>setProfile(p=>({...p,appType:e.target.value}))} />)}
                    </div>
                  </div>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:14, color:c.text }}>📊 Your academic profile</div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
                      <div>
                        <Lbl>Cumulative GPA</Lbl>
                        <input style={inp} className="inp-f" type="number" min="2.0" max="4.0" step="0.01" placeholder="e.g. 3.72" value={profile.gpa} onChange={e=>setProfile(p=>({...p,gpa:e.target.value}))} />
                      </div>
                      <div>
                        <Lbl>Science GPA (BCPM)</Lbl>
                        <input style={inp} className="inp-f" type="number" min="1.5" max="4.0" step="0.01" placeholder="e.g. 3.65" value={profile.sgpa} onChange={e=>setProfile(p=>({...p,sgpa:e.target.value}))} />
                      </div>
                    </div>
                    <div style={{ padding:"10px 14px", borderRadius:10, background:c.accentBg, border:`1px solid ${c.accentBorder}`, marginBottom:16 }}>
                      <p style={{ fontSize:12, color:c.accent, margin:0, lineHeight:1.6 }}>
                        <strong>About science GPA:</strong> Many schools review your Biology, Chemistry, Physics, and Math GPA as part of their process. If you're unsure of your BCPM GPA, your cumulative GPA works just fine here.
                      </p>
                    </div>
                    <Lbl>MCAT Score</Lbl>
                    <input style={{ ...inp, maxWidth:180 }} className="inp-f" type="number" min="472" max="528" placeholder="e.g. 513" value={profile.mcat} onChange={e=>setProfile(p=>({...p,mcat:e.target.value}))} />
                  </div>

                  {/* CARS Subscore */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:12, color:c.text }}>🧠 CARS Subscore <span style={{ fontWeight:400, color:c.textMuted, fontSize:12 }}>(optional — skip if unsure)</span></div>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <input style={{ ...inp, maxWidth:120 }} className="inp-f" type="number" min="118" max="132" placeholder="e.g. 128" value={profile.cars} onChange={e=>setProfile(p=>({...p,cars:e.target.value}))} />
                      {profile.cars && parseInt(profile.cars) >= 118 && parseInt(profile.cars) <= 132 && (
                        <span style={{ fontSize:12, color:parseInt(profile.cars) >= 129 ? '#27AE60' : parseInt(profile.cars) >= 127 ? c.textSub : '#C0392B', fontWeight:600 }}>
                          {parseInt(profile.cars) >= 129 ? "✓ You're in great shape here" : parseInt(profile.cars) >= 127 ? "~ You're competitive at most programs" : "Worth noting — a few programs weigh this heavily"}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize:11, color:c.textMuted, marginTop:6, lineHeight:1.6 }}>
                      A few research-intensive programs pay close attention to CARS. We'll use this to give you a more accurate picture — but it doesn't lock you out of anything.
                    </p>
                  </div>

                  {/* GPA Trend */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>📈 How has your GPA moved over time?</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:14 }}>
                      A 3.5 that kept climbing tells a completely different story than one that dipped. Schools — especially community-focused programs — deeply value growth and resilience. There's no wrong answer here.
                    </p>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {[
                        { v:'upward',   emoji:'📈', l:'Improving',  sub:'I finished stronger than I started' },
                        { v:'flat',     emoji:'➡️', l:'Steady', sub:'Consistent throughout' },
                        { v:'downward', emoji:'📉', l:'Some dips', sub:'Started stronger, had some challenges' },
                      ].map(({ v, emoji, l, sub }) => {
                        const active = profile.gpaTrend === v;
                        const accent = v==='upward' ? '#27AE60' : v==='downward' ? '#DC2626' : c.accent;
                        const accentBg = v==='upward' ? 'rgba(39,174,96,0.08)' : v==='downward' ? 'rgba(220,38,38,0.08)' : c.accentBg;
                        const accentBorder = v==='upward' ? 'rgba(39,174,96,0.25)' : v==='downward' ? 'rgba(220,38,38,0.25)' : c.accentBorder;
                        return (
                          <label key={v} style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:10, border:`1px solid ${active ? accentBorder : c.border}`, background: active ? accentBg : c.bgCard, cursor:'pointer', transition:'all 0.15s', flex:'1 1 120px' }}>
                            <input type="radio" name="gpaTrend" value={v} checked={active} onChange={e=>setProfile(p=>({...p,gpaTrend:e.target.value}))} style={{ display:'none' }} />
                            <span style={{ fontSize:22 }}>{emoji}</span>
                            <div>
                              <div style={{ fontSize:13, fontWeight:700, color: active ? accent : c.text }}>{l}</div>
                              <div style={{ fontSize:10, color: active ? accent : c.textMuted, opacity:0.9 }}>{sub}</div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    {profile.gpaTrend === 'upward' && (
                      <div style={{ marginTop:10, padding:'8px 12px', borderRadius:8, background:'rgba(39,174,96,0.06)', border:'1px solid rgba(39,174,96,0.2)' }}>
                        <p style={{ fontSize:11, color:'#27AE60', margin:0, lineHeight:1.6 }}>✓ An upward arc is a real strength. Mission-focused and community programs actively look for growth — this works in your favor.</p>
                      </div>
                    )}
                    {profile.gpaTrend === 'downward' && (
                      <div style={{ marginTop:10, padding:'8px 12px', borderRadius:8, background:'rgba(220,38,38,0.06)', border:'1px solid rgba(220,38,38,0.2)' }}>
                        <p style={{ fontSize:11, color:'#DC2626', margin:0, lineHeight:1.6 }}>We'll factor this in so your list is realistic. Remember: context matters — many students have strong explanations for difficult semesters, and some schools respond well to that narrative.</p>
                      </div>
                    )}
                  </div>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🏠 State of Residency</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:12 }}>State schools can reserve 70–95% of seats for in-state applicants. Your state is a major factor in which schools are realistic for you.</p>
                    <select style={{ ...inp, appearance:"none", backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='7'%3E%3Cpath d='M1 1l4.5 4.5L10 1' stroke='${encodeURIComponent(c.textMuted)}' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat:"no-repeat", backgroundPosition:"right 14px center" }} className="inp-f" value={profile.state} onChange={e=>setProfile(p=>({...p,state:e.target.value}))}>
                      <option value="">Select your state</option>
                      {US_STATES.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  {/* Application Timing */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>📅 When are you planning to submit?</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:12 }}>
                      AMCAS uses rolling admissions, which means earlier tends to be better. We'll factor your timing into the list so your expectations match reality — no surprises later.
                    </p>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {[
                        { v:'june',      l:'Early June',  sub:'Great timing' },
                        { v:'july',      l:'July',        sub:'Solid window' },
                        { v:'august',    l:'August',      sub:'Still competitive' },
                        { v:'september', l:'September',   sub:'Worth knowing' },
                        { v:'october',   l:'October+',    sub:"We'll plan around it" },
                      ].map(({ v, l, sub }) => (
                        <label key={v} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2, padding:'10px 14px', borderRadius:10, border:`1px solid ${profile.submitTiming===v ? c.accent : c.border}`, background:profile.submitTiming===v ? c.accentBg : c.bgCard, cursor:'pointer', transition:'all 0.15s', minWidth:90, textAlign:'center' }}>
                          <input type="radio" name="submitTiming" value={v} checked={profile.submitTiming===v} onChange={e=>setProfile(p=>({...p,submitTiming:e.target.value}))} style={{ display:'none' }} />
                          <span style={{ fontSize:13, fontWeight:700, color:profile.submitTiming===v ? c.accent : c.text }}>{l}</span>
                          <span style={{ fontSize:10, color:profile.submitTiming===v ? c.accent : c.textMuted, fontWeight:500 }}>{sub}</span>
                        </label>
                      ))}
                    </div>
                    {(profile.submitTiming === 'september' || profile.submitTiming === 'october') && (
                      <div style={{ marginTop:10, padding:'8px 12px', borderRadius:8, background:'rgba(220,50,50,0.06)', border:'1px solid rgba(220,50,50,0.15)' }}>
                        <p style={{ fontSize:11, color:'#C0392B', margin:0, lineHeight:1.6 }}>
                          Applying later in the cycle means fewer open seats at many programs. We'll adjust your list to reflect that honestly — so you can plan with a clear picture rather than finding out later.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Application Budget */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>💵 Do you have a budget in mind for secondaries?</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:14 }}>
                      Secondary fees add up quickly — typically $50–$110 per school. If you have a budget in mind, we'll help you spend it wisely. Totally fine to skip this for now.
                    </p>
                    {/* Quick-select presets */}
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
                      {[
                        { v:'1500', l:'$1,500' },
                        { v:'2000', l:'$2,000' },
                        { v:'2500', l:'$2,500' },
                        { v:'3000', l:'$3,000' },
                        { v:'',     l:'No limit' },
                      ].map(({ v, l }) => {
                        const active = profile.budget === v;
                        return (
                          <button key={l} onClick={() => setProfile(p => ({ ...p, budget: v }))}
                            style={{ padding:'7px 14px', borderRadius:8, border:`1px solid ${active ? c.accent : c.border}`, background: active ? c.accentBg : c.bgCard, color: active ? c.accent : c.textSub, fontSize:12, fontWeight:active?700:500, cursor:'pointer', transition:'all 0.15s', fontFamily:'inherit' }}>
                            {l}
                          </button>
                        );
                      })}
                    </div>
                    {/* Custom input */}
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ fontSize:14, fontWeight:600, color:c.textMuted }}>$</span>
                      <input
                        style={{ ...inp, maxWidth:160 }}
                        className="inp-f"
                        type="number"
                        min="500"
                        max="10000"
                        step="100"
                        placeholder="Custom amount"
                        value={profile.budget}
                        onChange={e => setProfile(p => ({ ...p, budget: e.target.value }))}
                      />
                      {profile.budget && parseInt(profile.budget) > 0 && (
                        <span style={{ fontSize:12, color:c.textMuted }}>
                          ≈ {Math.floor(parseInt(profile.budget) / 85)} secondaries at avg $85
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    style={{ ...btnP, width:"100%", fontSize:16, padding:16, opacity: step1Valid ? 1 : 0.5 }}
                    className="hov-btn"
                    disabled={!step1Valid}
                    onClick={() => goFormStep(2)}
                  >
                    Next: Your experience →
                  </button>
                  {!step1Valid
                    ? <p style={{ textAlign:"center", fontSize:12, color:c.textMuted, marginTop:8 }}>Add your GPA and MCAT to continue</p>
                    : <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, marginTop:10 }}>
                        <span style={{ fontSize:11, color:c.textMuted }}>Up next:</span>
                        {["🏥 Clinical","🔬 Research","🤝 Volunteering","🎯 Extracurriculars"].map(t => (
                          <span key={t} style={{ fontSize:11, color:c.textMuted, background:c.bgSub, border:("1px solid " + c.border), borderRadius:99, padding:"2px 8px" }}>{t}</span>
                        ))}
                      </div>
                  }
                </div>
              </div>
            )}

            {/* ── STEP 2: EXPERIENCE ── */}
            {formStep === 2 && (
              <div>
                <div style={{ marginBottom:28 }}>
                  <h2 style={{ fontSize:26, fontWeight:800, letterSpacing:"-0.04em", marginBottom:8 }}>Tell us about yourself</h2>
                  <p style={{ fontSize:14, color:c.textSub, lineHeight:1.65 }}>This is where your full picture comes through. Schools care deeply about who you are beyond your stats — and so do we. The detail fields are optional but the more you share, the more personalized your list and essays will be.</p>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:14, color:c.text }}>🏥 Clinical Experience</div>
                    <Lbl>Clinical hours (paid or volunteer patient contact)</Lbl>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                      {[{v:"none",l:"Still building"},{v:"some",l:"100–500 hrs"},{v:"extensive",l:"500+ hrs"}].map(r=><Chip key={r.v} name="clinical" value={r.v} label={r.l} checked={profile.clinical===r.v} onChange={e=>setProfile(p=>({...p,clinical:e.target.value}))} />)}
                    </div>
                    <Lbl>Physician shadowing</Lbl>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {[{v:"none",l:"Not yet"},{v:"some",l:"1–100 hrs"},{v:"extensive",l:"100+ hrs"}].map(r=><Chip key={r.v} name="shadowing" value={r.v} label={r.l} checked={profile.shadowing===r.v} onChange={e=>setProfile(p=>({...p,shadowing:e.target.value}))} />)}
                    </div>
                  </div>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🔬 Research Experience</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:12 }}>Research-heavy schools (Hopkins, Stanford, Mayo) weigh this heavily. Mission-driven schools care much less about lab time.</p>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                      {[{v:"none",l:"Not yet"},{v:"some",l:"1–2 years"},{v:"extensive",l:"3+ years / publications"}].map(r=><Chip key={r.v} name="research" value={r.v} label={r.l} checked={profile.research===r.v} onChange={e=>setProfile(p=>({...p,research:e.target.value}))} />)}
                    </div>
                    {profile.research !== "none" && (
                      <div>
                        <div style={{ fontSize:11, fontWeight:600, color:c.accent, marginBottom:5, letterSpacing:"0.04em", textTransform:"uppercase" }}>Tell us more <span style={{ fontWeight:400, color:c.textMuted, textTransform:"none", letterSpacing:0 }}>— optional, helps AI personalize your essays</span></div>
                        <textarea style={{ ...inp, resize:"vertical", minHeight:70, fontSize:12, lineHeight:1.65 }} className="inp-f" placeholder="e.g. Spent 2 summers in a cardiology lab at Penn studying BRCA1 mutations. Co-authored a poster presented at AHA 2024..." value={profile.researchDetails || ""} onChange={e => setProfile(p => ({ ...p, researchDetails: e.target.value }))} />
                      </div>
                    )}
                  </div>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🤝 Community Service & Volunteering</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:12 }}>Non-clinical volunteering — tutoring, food banks, outreach, community organizing. Mission-focused and primary care schools score this heavily.</p>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                      {[{v:"none",l:"Still building"},{v:"some",l:"Moderate (50–200 hrs)"},{v:"extensive",l:"Extensive (200+ hrs)"}].map(r=><Chip key={r.v} name="volunteering" value={r.v} label={r.l} checked={profile.volunteering===r.v} onChange={e=>setProfile(p=>({...p,volunteering:e.target.value}))} />)}
                    </div>
                    {profile.volunteering !== "none" && (
                      <div>
                        <div style={{ fontSize:11, fontWeight:600, color:c.accent, marginBottom:5, letterSpacing:"0.04em", textTransform:"uppercase" }}>Tell us more <span style={{ fontWeight:400, color:c.textMuted, textTransform:"none", letterSpacing:0 }}>— optional, helps AI personalize your essays</span></div>
                        <textarea style={{ ...inp, resize:"vertical", minHeight:70, fontSize:12, lineHeight:1.65 }} className="inp-f" placeholder="e.g. Weekly tutor at low-income high school for 3 years, health fair organizer for underserved communities in Newark..." value={profile.volunteeringDetails || ""} onChange={e => setProfile(p => ({ ...p, volunteeringDetails: e.target.value }))} />
                      </div>
                    )}
                  </div>

                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🎯 Non-Medical Extracurriculars</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:12 }}>Sports, music, leadership roles, clubs, entrepreneurship — anything that shows who you are outside medicine. Top programs specifically look for this to identify well-rounded applicants.</p>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                      {[{v:"none",l:"Minimal"},{v:"some",l:"A few activities"},{v:"extensive",l:"Leadership / standout"}].map(r=><Chip key={r.v} name="extracurriculars" value={r.v} label={r.l} checked={profile.extracurriculars===r.v} onChange={e=>setProfile(p=>({...p,extracurriculars:e.target.value}))} />)}
                    </div>
                    {profile.extracurriculars !== "none" && (
                      <div>
                        <div style={{ fontSize:11, fontWeight:600, color:c.accent, marginBottom:5, letterSpacing:"0.04em", textTransform:"uppercase" }}>Tell us more <span style={{ fontWeight:400, color:c.textMuted, textTransform:"none", letterSpacing:0 }}>— optional, helps AI personalize your essays</span></div>
                        <textarea style={{ ...inp, resize:"vertical", minHeight:70, fontSize:12, lineHeight:1.65 }} className="inp-f" placeholder="e.g. Competed in sailing at national level, founded a car photography club with 400 members, played hockey D1 walk-on..." value={profile.extracurricularsDetails || ""} onChange={e => setProfile(p => ({ ...p, extracurricularsDetails: e.target.value }))} />
                      </div>
                    )}
                  </div>

                  {/* Background — URM + First-Gen */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🌱 A little about your background</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.65, marginBottom:4 }}>
                      Many programs have explicit missions around building a more representative physician workforce — and your background can genuinely strengthen your candidacy at those schools. Sharing this helps us give you a more accurate list.
                    </p>
                    <p style={{ fontSize:11, color:c.textMuted, lineHeight:1.5, marginBottom:14, fontStyle:'italic' }}>
                      Completely optional — skip anything that doesn't feel right.
                    </p>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>

                      {/* URM toggle */}
                      <label style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'14px 16px', borderRadius:10, border:`1px solid ${profile.urim ? 'rgba(168,85,247,0.3)' : c.border}`, background: profile.urim ? 'rgba(168,85,247,0.06)' : c.bgCard, cursor:'pointer', transition:'all 0.15s' }}>
                        <div style={{ position:'relative', marginTop:2, flexShrink:0 }}>
                          <input type="checkbox" checked={profile.urim} onChange={e=>setProfile(p=>({...p,urim:e.target.checked}))} style={{ display:'none' }} />
                          <div style={{ width:20, height:20, borderRadius:5, border:`2px solid ${profile.urim ? '#9333EA' : c.border}`, background: profile.urim ? '#9333EA' : 'transparent', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}>
                            {profile.urim && <span style={{ color:'#fff', fontSize:12, lineHeight:1 }}>✓</span>}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:700, color: profile.urim ? '#9333EA' : c.text, marginBottom:2 }}>Underrepresented in Medicine (URiM)</div>
                          <div style={{ fontSize:11, color: profile.urim ? '#9333EA' : c.textMuted, lineHeight:1.6, opacity: profile.urim ? 0.9 : 1 }}>
                            Black / African American, Hispanic / Latino, Native American, Alaska Native, Native Hawaiian, or Pacific Islander
                          </div>
                        </div>
                      </label>

                      {/* First-gen toggle */}
                      <label style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'14px 16px', borderRadius:10, border:`1px solid ${profile.firstGen ? 'rgba(168,85,247,0.3)' : c.border}`, background: profile.firstGen ? 'rgba(168,85,247,0.06)' : c.bgCard, cursor:'pointer', transition:'all 0.15s' }}>
                        <div style={{ position:'relative', marginTop:2, flexShrink:0 }}>
                          <input type="checkbox" checked={profile.firstGen} onChange={e=>setProfile(p=>({...p,firstGen:e.target.checked}))} style={{ display:'none' }} />
                          <div style={{ width:20, height:20, borderRadius:5, border:`2px solid ${profile.firstGen ? '#9333EA' : c.border}`, background: profile.firstGen ? '#9333EA' : 'transparent', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}>
                            {profile.firstGen && <span style={{ color:'#fff', fontSize:12, lineHeight:1 }}>✓</span>}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:700, color: profile.firstGen ? '#9333EA' : c.text, marginBottom:2 }}>First-generation college student</div>
                          <div style={{ fontSize:11, color: profile.firstGen ? '#9333EA' : c.textMuted, lineHeight:1.6, opacity: profile.firstGen ? 0.9 : 1 }}>
                            Neither parent completed a four-year college degree
                          </div>
                        </div>
                      </label>

                    </div>
                    {(profile.urim || profile.firstGen) && (
                      <div style={{ marginTop:12, padding:'10px 14px', borderRadius:8, background:'rgba(168,85,247,0.06)', border:'1px solid rgba(168,85,247,0.2)', display:'flex', alignItems:'flex-start', gap:8 }}>
                        <span style={{ fontSize:13, flexShrink:0 }}>✓</span>
                        <p style={{ fontSize:11, color:'#9333EA', margin:0, lineHeight:1.65 }}>
                          Your list will be adjusted to reflect documented acceptance rate advantages at programs that actively recruit {profile.urim && profile.firstGen ? 'URiM and first-generation applicants' : profile.urim ? 'underrepresented applicants' : 'first-generation applicants'}. This is especially strong at community and mission-focused schools.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Specialty Intent */}
                  <div style={card}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:6, color:c.text }}>🎯 What kind of physician do you see yourself becoming?</div>
                    <p style={{ fontSize:12, color:c.textMuted, lineHeight:1.6, marginBottom:14 }}>
                      It's okay if you're not 100% sure yet — most people aren't. Even a general direction helps us surface schools whose missions genuinely match where you're headed, which can make a real difference in both fit and chances.
                    </p>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      {[
                        { v:'research',     emoji:'🔬', l:'Research / Academic',  sub:'MD-PhD, lab, bench science' },
                        { v:'primary_care', emoji:'🏥', l:'Primary Care / Rural', sub:'FM, IM, peds, underserved' },
                        { v:'surgery',      emoji:'🔪', l:'Surgery / Procedural', sub:'Surgery, ortho, plastics' },
                        { v:'global_health',emoji:'🌍', l:'Global / Public Health',sub:'International, policy' },
                        { v:'underserved',  emoji:'❤️', l:'Underserved / Equity',  sub:'FQHCs, community health' },
                        { v:'undecided',    emoji:'🤔', l:'Undecided',             sub:'Skip — no adjustment' },
                      ].map(({ v, emoji, l, sub }) => (
                        <label key={v} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:10, border:`1px solid ${profile.specialty===v ? c.accent : c.border}`, background:profile.specialty===v ? c.accentBg : c.bgCard, cursor:'pointer', transition:'all 0.15s', flex:'1 1 calc(50% - 4px)', minWidth:180 }}>
                          <input type="radio" name="specialty" value={v} checked={profile.specialty===v} onChange={e=>setProfile(p=>({...p,specialty:e.target.value}))} style={{ display:'none' }} />
                          <span style={{ fontSize:20 }}>{emoji}</span>
                          <div>
                            <div style={{ fontSize:12, fontWeight:700, color:profile.specialty===v ? c.accent : c.text, lineHeight:1.3 }}>{l}</div>
                            <div style={{ fontSize:10, color:profile.specialty===v ? c.accent : c.textMuted, opacity:0.85 }}>{sub}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                    {profile.specialty && profile.specialty !== 'undecided' && (
                      <div style={{ marginTop:12, padding:'8px 12px', borderRadius:8, background:c.accentBg, border:`1px solid ${c.accentBorder}` }}>
                        <p style={{ fontSize:11, color:c.accent, margin:0, lineHeight:1.6 }}>
                          ✓ We'll boost schools that explicitly train for <strong>{profile.specialty === 'primary_care' ? 'primary care & rural medicine' : profile.specialty === 'research' ? 'research & academic medicine' : profile.specialty === 'global_health' ? 'global & public health' : profile.specialty === 'underserved' ? 'underserved communities' : 'surgery & procedural specialties'}</strong> and adjust your tier placements accordingly.
                        </p>
                      </div>
                    )}
                  </div>

                  <button style={{ ...btnP, width:"100%", fontSize:16, padding:16 }} className="hov-btn" disabled={!step2Valid||generating} onClick={handleGenerate}>
                    {generating ? "Finding your best-fit schools…" : "Build my personalized list →"}
                  </button>
                  {generating && (
                  <div style={{ marginTop:12 }}>
                    <div style={{ height:3, borderRadius:99, overflow:"hidden", background:c.border, marginBottom:10 }}>
                      <div className="shimmer" style={{ height:"100%" }} />
                    </div>
                    <p style={{ fontSize:12, color:c.textMuted, textAlign:"center", lineHeight:1.6 }}>
                      Scoring your profile against 115 schools across 10 layers…
                    </p>
                  </div>
                )}

                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  }

    /* ══════════════════════════════════════════════════════════════
     RESULTS PAGE (with tabs: School List + Essay Writer)
  ══════════════════════════════════════════════════════════════ */
  if (page === "results") {
    if (!currentUser) { setTimeout(() => setPage("auth"), 0); return null; }
    const ResultsPage = () => {
      const [selectedSchool, setSelectedSchool] = useState(null);
      const [selectedPrompt, setSelectedPrompt] = useState(null);
      const [generatedEssay, setGeneratedEssay] = useState("");
      const [essayLoading, setEssayLoading]     = useState(false);
      const [essayError, setEssayError]         = useState("");
      const [paywallContext, setPaywallContext]  = useState("list");
      // tab, expandedQ live in parent scope — stable across remounts
      const tab    = resultsTab;
      const setTab = setResultsTab;

      // For free users, auto-select their top target school + first prompt
      const topSchool = results.target[0] || results.reach[0] || results.safety[0] || null;
      const freeSchoolPrompts = topSchool ? (SECONDARY_PROMPTS[topSchool.name] || SECONDARY_PROMPTS["default"]) : [];

      // Paid users see all schools; free users only see unlocked schools (top 2 per tier)
      const unlockedSchools = [
        ...results.reach.slice(0, 2),
        ...results.target.slice(0, 2),
        ...results.safety.slice(0, 2),
      ];
      const allSchools = isPaid
        ? [...results.reach, ...results.target, ...results.safety]
        : unlockedSchools;

      const prompts = selectedSchool
        ? (SECONDARY_PROMPTS[selectedSchool.name] || SECONDARY_PROMPTS["default"])
        : [];
      const filledCount = Object.values(storyBank).filter(v => v && v.trim().length > 20).length;

      const handleStoryChange = (id, val) => {
        setStoryBank(prev => ({ ...prev, [id]: val }));
      };

      const generateEssay = async () => {
        if (!selectedSchool || !selectedPrompt) return;
        if (!isPaid && freeEssayUsed) {
          setPaywallContext("essay");
          setShowPaywall(true);
          return;
        }
        setEssayLoading(true); setEssayError(""); setGeneratedEssay("");
        const storyCtx = STORY_QUESTIONS
          .filter(q => storyBank[q.id] && storyBank[q.id].trim().length > 10)
          .map(q => `${q.label}:\n${storyBank[q.id]}`).join("\n\n");
        const sysPrompt = `You are an expert medical school admissions essay coach. Write personalized, authentic secondary essays. Be specific, vivid, and human — never generic. Pull directly from the student's stories. Never use clichés like "ever since I was young" or "passion for helping others." Essays must feel like they could only be written by this specific person.`;
        const userPrompt = `Write a secondary essay for ${selectedSchool.name}.\n\nPROMPT: "${selectedPrompt.prompt}"\n\nSTUDENT PROFILE:\nGPA: ${profile.gpa} | MCAT: ${profile.mcat} | Type: ${profile.appType} | State: ${profile.state}\nResearch: ${profile.research}${profile.researchDetails ? ` — ${profile.researchDetails}` : ""}\nClinical: ${profile.clinical} | Volunteering: ${profile.volunteering}${profile.volunteeringDetails ? ` — ${profile.volunteeringDetails}` : ""}\nExtracurriculars: ${profile.extracurriculars}${profile.extracurricularsDetails ? ` — ${profile.extracurricularsDetails}` : ""}\n\n${storyCtx ? `STUDENT STORIES (pull specific details, scenes, and quotes from these):\n${storyCtx}` : "No stories provided — write a strong draft and clearly mark [ADD YOUR STORY HERE] where personal details should go."}\n\nInstructions: Open with a specific scene or moment. Use concrete details. Connect directly to this school's specific mission. End with forward momentum. First person, polished but natural. Respect the word limit.`;
        try {
          const res = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000, system:sysPrompt, messages:[{ role:"user", content:userPrompt }] })
          });
          const data = await res.json();
          if (data.content?.[0]) {
            setGeneratedEssay(data.content[0].text);
            // Mark free essay as used
            if (!isPaid && !freeEssayUsed) {
              setFreeEssayUsed(true);
              saveFreeEssayUsed(true, currentUser?.email);
            }
          } else {
            setEssayError("Something went wrong. Please try again.");
          }
        } catch(e) { setEssayError("Network error. Please try again."); }
        setEssayLoading(false);
      };

      const tabBtn = (id, label, badge) => (
        <button onClick={() => setTab(id)} style={{ padding:"10px 20px", fontSize:14, fontWeight:600, fontFamily:"inherit", cursor:"pointer", border:"none", background:"none", color:tab===id?c.accent:c.textMuted, borderBottom:`2px solid ${tab===id?c.accent:"transparent"}`, transition:"all 0.15s", letterSpacing:"-0.01em", display:"flex", alignItems:"center", gap:8 }}>
          {label}
          {badge && <span style={{ fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:99, background:c.accentBg, color:c.accent, border:`1px solid ${c.accentBorder}` }}>{badge}</span>}
        </button>
      );

      // Inline paywall card shown after free essay is used
      const EssayPaywallCard = () => (
        <div style={{ ...card, border:`1px solid ${c.accentBorder}`, background:c.accentBg, textAlign:"center", padding:"32px 28px" }}>
          <div style={{ fontSize:32, marginBottom:12 }}>✦</div>
          <h3 style={{ fontSize:18, fontWeight:800, letterSpacing:"-0.03em", marginBottom:8 }}>You've used your 1 free essay</h3>
          <p style={{ fontSize:14, color:c.textSub, lineHeight:1.65, marginBottom:20, maxWidth:360, margin:"0 auto 20px" }}>
            Liked what you saw? Upgrade to generate unlimited AI essays for every school on your list — personalized to your exact story bank.
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap", marginBottom:16 }}>
            {["Unlimited essays","All schools","Story-driven drafts","Regenerate anytime"].map(f => (
              <span key={f} style={{ fontSize:12, fontWeight:600, padding:"5px 12px", borderRadius:99, background:c.bgCard, border:`1px solid ${c.border}`, color:c.textSub }}>✓ {f}</span>
            ))}
          </div>
          <button style={{ ...btnP, fontSize:15, padding:"14px 36px" }} className="hov-btn"
            onClick={() => { setPaywallContext("essay"); setShowPaywall(true); }}>
            Unlock unlimited essays — $49
          </button>
          <p style={{ fontSize:11, color:c.textMuted, marginTop:12 }}>One-time · No subscription</p>
        </div>
      );

      return (
        <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh", transition:"background 0.3s,color 0.3s" }}>
          <style>{globalCss}</style>
          <NavBar
            extras={<button style={{ background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:600, color:c.textSub, display:"flex", alignItems:"center", gap:5, padding:0 }} className="hov-ghost" onClick={() => setPage("home")}>← Home</button>}
            center={<NavPageLabel>Your School List</NavPageLabel>}
            right={!isPaid ? <button style={{ ...btnG, fontSize:13, padding:"9px 16px", color:c.accent, borderColor:c.accentBorder, background:c.accentBg }} className="hov-ghost" onClick={() => { setPaywallContext("list"); setShowPaywall(true); }}>{!isPaid ? `Unlock all ${total} schools — $49` : 'Full access'}</button> : null}
          />

          <div style={{ maxWidth:760, margin:"0 auto", padding:"40px 24px 80px" }}>

            {/* Celebration banner — shown on first view */}
            <div className="fu" style={{ marginBottom:24, padding:"20px 24px", borderRadius:16,
              background:"linear-gradient(135deg,rgba(74,108,247,0.06),rgba(124,58,237,0.06))",
              border:`1px solid ${c.accentBorder}`,
              display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <span style={{ fontSize:28 }}>🎉</span>
                <div>
                  <div style={{ fontSize:15, fontWeight:800, color:c.text, letterSpacing:"-0.02em" }}>
                    Your list is ready, {currentUser?.name?.split(" ")[0] || ""}
                  </div>
                  <div style={{ fontSize:13, color:c.textSub, marginTop:2 }}>
                    {(results?.reach?.length||0)+(results?.target?.length||0)+(results?.safety?.length||0)} schools scored across 10 layers of your profile
                  </div>
                </div>
              </div>
              <button onClick={() => setPage("dashboard")}
                style={{ ...btnP, fontSize:13, padding:"10px 20px",
                  background:"linear-gradient(135deg,#4A6CF7,#7C3AED)" }}
                className="hov-btn">
                Open Dashboard →
              </button>
            </div>

            {/* Stats card */}
            <div className="fu1" style={{ ...card, marginBottom:24, padding:32, boxShadow:c.shadowLg }}>
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:12, marginBottom:20 }}>
                <Lbl>Your results</Lbl>
                {!isPaid && (
                  <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:dark?"rgba(255,200,0,0.1)":"rgba(245,158,11,0.08)", border:`1px solid ${dark?"rgba(255,200,0,0.2)":"rgba(245,158,11,0.25)"}`, borderRadius:99, padding:"5px 12px" }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:"#D97706", display:"inline-block" }} />
                    <span style={{ fontSize:11, fontWeight:600, color:"#D97706" }}>Free plan — showing top 2 schools per tier</span>
                  </div>
                )}
              </div>
              <div style={{ display:"flex", gap:40, flexWrap:"wrap", marginBottom:20 }}>
                <div>
                  <div style={{ fontSize:50, fontWeight:900, letterSpacing:"-0.05em", color:c.accent, lineHeight:1 }}>${savingsAnim.toLocaleString()}</div>
                  <div style={{ fontSize:13, color:c.textSub, marginTop:6 }}>estimated savings vs. broad applying</div>
                </div>
                <div style={{ borderLeft:`1px solid ${c.border}`, paddingLeft:40 }}>
                  <div style={{ fontSize:50, fontWeight:900, letterSpacing:"-0.05em", lineHeight:1 }}>{totalAnim}</div>
                  <div style={{ fontSize:13, color:c.textSub, marginTop:6 }}>
                    schools in your smart list
                    {trimmedTotal > 0 && <span style={{ display:'block', fontSize:11, color:'#27AE60', marginTop:3, fontWeight:600 }}>✂️ +{trimmedTotal} cut to save you money</span>}
                  </div>
                </div>
              </div>

              {/* Budget utilization bar — only shown if budget is set */}
              {profile.budget && parseInt(profile.budget) > 0 && (() => {
                const budget = parseInt(profile.budget);
                const listCost = results ? [...results.reach, ...results.target, ...results.safety].reduce((s, sch) => s + (sch.fee || 75), 0) : 0;
                const pct = Math.min(100, Math.round(listCost / budget * 100));
                const over = listCost > budget;
                const barColor = over ? '#DC2626' : pct > 85 ? '#F59E0B' : '#27AE60';
                return (
                  <div style={{ marginBottom:16, padding:'14px 18px', borderRadius:12, background:dark?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.02)', border:`1px solid ${over ? 'rgba(220,38,38,0.2)' : c.border}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:8 }}>
                      <span style={{ fontSize:12, fontWeight:700, color:c.text }}>💵 Application Budget</span>
                      <span style={{ fontSize:13, fontWeight:700, color:barColor }}>
                        ${listCost.toLocaleString()} / ${budget.toLocaleString()}
                        {over && <span style={{ fontSize:11, marginLeft:6, fontWeight:600 }}>⚠ over budget</span>}
                      </span>
                    </div>
                    <div style={{ height:8, borderRadius:99, background:dark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.07)', overflow:'hidden', marginBottom:6 }}>
                      <div style={{ height:'100%', width:`${pct}%`, background:barColor, borderRadius:99, transition:'width 0.6s ease' }} />
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between' }}>
                      <span style={{ fontSize:11, color:c.textMuted }}>
                        {over
                          ? `$${(listCost - budget).toLocaleString()} over budget — check the Fee Optimizer tab to find cuts`
                          : `$${(budget - listCost).toLocaleString()} remaining · list uses ${pct}% of your budget`
                        }
                      </span>
                      {over && (
                        <button onClick={() => setResultsTab('roi')} style={{ fontSize:11, fontWeight:700, color:c.accent, background:'none', border:'none', cursor:'pointer', fontFamily:'inherit', padding:0 }}>
                          Open Fee Optimizer →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                {["reach","target","safety"].map(tier => results[tier].length > 0 && (
                  <span key={tier} style={{ display:"inline-flex", alignItems:"center", gap:6 }}>
                    <TierPill tier={tier}/>
                    <span style={{ fontSize:13, color:c.textSub }}>{results[tier].length}</span>
                  </span>
                ))}
                <span style={{ marginLeft:"auto", fontSize:13, color:c.textMuted }}>
                  Est. cost: <b style={{ color:c.text }}>${smartCost.toLocaleString()}</b>
                </span>
              </div>
            </div>

            {/* ── PROFILE INTELLIGENCE CARD ── */}
            {(() => {
              const gpaZ   = ((parseFloat(profile.gpa)||0) - 3.72) / 0.15;
              const mcatZ  = ((parseInt(profile.mcat)||0) - 511) / 6;
              const gpaP   = Math.min(99, Math.max(1, Math.round(50 + gpaZ * 22)));
              const mcatP  = Math.min(99, Math.max(1, Math.round(50 + mcatZ * 18)));
              const natP   = Math.min(99, Math.max(1, Math.round((gpaP + mcatP) / 2)));
              const strengthLabel = natP >= 85 ? "Elite" : natP >= 70 ? "Competitive" : natP >= 50 ? "Average" : "Below Average";
              const strengthColor = natP >= 85 ? c.accent : natP >= 70 ? "#27AE60" : natP >= 50 ? "#D97706" : "#EF4444";
              return (
                <div className="fu1" style={{ ...card, marginBottom:24, padding:"20px 24px" }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14, flexWrap:"wrap", gap:10 }}>
                    <div style={{ fontWeight:700, fontSize:13, color:c.text }}>📊 Profile Intelligence</div>
                    <span style={{ fontSize:11, color:c.textMuted, fontStyle:"italic" }}>vs. national MD applicant pool</span>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:14 }}>
                    <div style={{ textAlign:"center", padding:"12px 8px", borderRadius:10, background:c.bgCard, border:`1px solid ${c.border}` }}>
                      <div style={{ fontSize:22, fontWeight:900, color:strengthColor, letterSpacing:"-0.03em" }}>{gpaP}<span style={{ fontSize:13, fontWeight:600 }}>th</span></div>
                      <div style={{ fontSize:11, color:c.textMuted, marginTop:2 }}>GPA percentile</div>
                    </div>
                    <div style={{ textAlign:"center", padding:"12px 8px", borderRadius:10, background:c.bgCard, border:`1px solid ${c.border}` }}>
                      <div style={{ fontSize:22, fontWeight:900, color:strengthColor, letterSpacing:"-0.03em" }}>{mcatP}<span style={{ fontSize:13, fontWeight:600 }}>th</span></div>
                      <div style={{ fontSize:11, color:c.textMuted, marginTop:2 }}>MCAT percentile</div>
                    </div>
                    <div style={{ textAlign:"center", padding:"12px 8px", borderRadius:10, background:c.bgCard, border:`1px solid ${c.border}` }}>
                      <div style={{ fontSize:22, fontWeight:900, color:strengthColor, letterSpacing:"-0.03em" }}>{natP}<span style={{ fontSize:13, fontWeight:600 }}>th</span></div>
                      <div style={{ fontSize:11, color:c.textMuted, marginTop:2 }}>Overall strength</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontSize:12, fontWeight:700, padding:"3px 10px", borderRadius:99, background:strengthColor + "18", color:strengthColor, border:`1px solid ${strengthColor}30` }}>
                      {strengthLabel} applicant
                    </span>
                    {splitterProfile !== 'balanced' && (
                      <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background: splitterProfile === 'mcat' ? c.accentBg : (dark?"rgba(39,174,96,0.12)":"rgba(39,174,96,0.08)"), color: splitterProfile === 'mcat' ? c.accent : "#27AE60", border:`1px solid ${splitterProfile === 'mcat' ? c.accentBorder : (dark?"rgba(39,174,96,0.25)":"rgba(39,174,96,0.2)")}` }}>
                        {splitterProfile === 'mcat' ? '↑ MCAT splitter' : '↑ GPA splitter'} — list adjusted
                      </span>
                    )}
                    {profile.specialty && profile.specialty !== 'undecided' && (
                      <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background:'rgba(168,85,247,0.08)', color:'#9333EA', border:'1px solid rgba(168,85,247,0.2)' }}>
                        🎯 {profile.specialty === 'primary_care' ? 'Primary care' : profile.specialty === 'research' ? 'Research track' : profile.specialty === 'global_health' ? 'Global health' : profile.specialty === 'underserved' ? 'Underserved' : 'Surgery'} — mission-aligned
                      </span>
                    )}
                    {profile.gpaTrend && profile.gpaTrend !== 'flat' && (
                      <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background: profile.gpaTrend==='upward' ? 'rgba(39,174,96,0.08)' : 'rgba(220,38,38,0.08)', color: profile.gpaTrend==='upward' ? '#27AE60' : '#DC2626', border:`1px solid ${profile.gpaTrend==='upward' ? 'rgba(39,174,96,0.25)' : 'rgba(220,38,38,0.25)'}` }}>
                        {profile.gpaTrend==='upward' ? '📈 Upward trend — applied' : '📉 Downward trend — applied'}
                      </span>
                    )}
                    {(profile.urim || profile.firstGen) && (
                      <span title={profile.urim ? "URiM applicants are admitted at documented higher rates across most programs. Tier thresholds are adjusted from 115/70/30 to 100/60/22 to reflect this reality. This is not a boost — it's a correction for benchmark bias in historical admitted class averages." : "First-generation status is weighted positively at community and mission-focused programs."} style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background:'rgba(168,85,247,0.06)', color:'#9333EA', border:'1px solid rgba(168,85,247,0.2)', cursor:'help' }}>
                        🌱 {profile.urim && profile.firstGen ? 'URiM + First-gen' : profile.urim ? 'URiM' : 'First-gen'} — thresholds adjusted
                      </span>
                    )}
                    <span style={{ fontSize:12, color:c.textMuted, marginLeft:"auto" }}>
                      {listHealth.counts.safety || 0} safeties · {listHealth.counts.target || 0} targets · {listHealth.counts.reach || 0} reaches
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Tabs */}
            <div className="fu1" style={{ display:"flex", borderBottom:`1px solid ${c.border}`, marginBottom:24, gap:4 }}>
              {tabBtn("list", "School List")}
              {tabBtn("essays", "AI Essay Writer", isPaid ? null : freeEssayUsed ? "Used" : "1 Free")}
              {tabBtn("roi", "💰 Fee Optimizer", isPaid ? null : "Pro")}
            </div>

            {/* ── SCHOOL LIST TAB ── */}
            {tab === "list" && (
              <div>
                {/* Data transparency notice */}
                <div style={{ display:"flex", alignItems:"flex-start", gap:10, marginBottom:16, padding:"11px 14px", borderRadius:10, background:dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.03)", border:`1px solid ${dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.08)"}` }}>
                  <span style={{ fontSize:14, marginTop:1 }}>ℹ️</span>
                  <p style={{ margin:0, fontSize:12, color:c.textMuted, lineHeight:1.6 }}>
                    <strong style={{ color:c.textSub }}>About this data:</strong> School averages are sourced from Shemmassian Academic Consulting (Feb 2026) and MedEdits (Dec 2025), which compile AAMC-published class profiles and school websites. Percentile ranges are statistically modeled. Hard cutoffs are estimated — always verify directly with each school.
                  </p>
                </div>
                {/* Free essay nudge — only for free users who haven't used their essay */}
                {!isPaid && !freeEssayUsed && topSchool && (
                  <button onClick={() => setTab("essays")}
                    style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, marginBottom:16, padding:"14px 18px", borderRadius:14, background:`linear-gradient(135deg, ${c.accentBg}, ${dark?"rgba(91,139,255,0.08)":"rgba(74,108,247,0.04)"})`, border:`1px solid ${c.accentBorder}`, cursor:"pointer", fontFamily:"inherit", textAlign:"left" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <span style={{ fontSize:20 }}>✦</span>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700, color:c.accent, marginBottom:2 }}>
                          Your free essay is ready for {topSchool.name}
                        </div>
                        <div style={{ fontSize:12, color:c.textSub }}>
                          We've pre-loaded their secondary prompts. Click to write your first draft.
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize:13, fontWeight:700, color:c.accent, whiteSpace:"nowrap" }}>Write it →</span>
                  </button>
                )}
                {/* ── SPLITTER PROFILE BANNER ── */}
                {splitterProfile !== 'balanced' && (
                  <div style={{ display:"flex", alignItems:"flex-start", gap:12, marginBottom:16, padding:"14px 16px", borderRadius:12, background: splitterProfile === 'mcat' ? (dark?"rgba(91,139,255,0.1)":"rgba(74,108,247,0.07)") : (dark?"rgba(72,199,142,0.1)":"rgba(39,174,96,0.07)"), border:`1px solid ${splitterProfile === 'mcat' ? c.accentBorder : (dark?"rgba(72,199,142,0.22)":"rgba(39,174,96,0.2)")}` }}>
                    <span style={{ fontSize:18, flexShrink:0 }}>{splitterProfile === 'mcat' ? '📈' : '📚'}</span>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700, color: splitterProfile === 'mcat' ? c.accent : (dark?"#5ECBA1":"#27AE60"), marginBottom:3 }}>
                        {splitterProfile === 'mcat' ? 'MCAT Splitter Profile Detected' : 'GPA Splitter Profile Detected'}
                      </div>
                      <p style={{ margin:0, fontSize:12, color:c.textSub, lineHeight:1.6 }}>
                        {splitterProfile === 'mcat'
                          ? "Your MCAT is significantly stronger than your GPA. We've adjusted your list to favor research-heavy programs that historically value MCAT performance as a proxy for academic aptitude — and deprioritized mission-driven schools where GPA consistency matters most."
                          : "Your GPA is significantly stronger than your MCAT. We've adjusted your list to favor mission-driven and community-focused programs that weight sustained academic performance — and flagged research-heavy schools where your MCAT may be a harder sell."}
                      </p>
                    </div>
                  </div>
                )}

                {/* ── APPLICATION TIMING BANNER ── */}
                {profile.submitTiming && profile.submitTiming !== 'august' && (
                  <div style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:12, padding:'11px 14px', borderRadius:10,
                    background: profile.submitTiming === 'june' || profile.submitTiming === 'july'
                      ? (dark?'rgba(39,174,96,0.08)':'rgba(39,174,96,0.06)')
                      : (dark?'rgba(220,50,50,0.08)':'rgba(220,50,50,0.06)'),
                    border: `1px solid ${profile.submitTiming === 'june' || profile.submitTiming === 'july' ? 'rgba(39,174,96,0.2)' : 'rgba(220,50,50,0.2)'}` }}>
                    <span style={{ fontSize:14, flexShrink:0 }}>
                      {profile.submitTiming === 'june' ? '🟢' : profile.submitTiming === 'july' ? '🟡' : '🔴'}
                    </span>
                    <div>
                      <div style={{ fontSize:12, fontWeight:700, color: profile.submitTiming === 'june' || profile.submitTiming === 'july' ? '#27AE60' : '#C0392B', marginBottom:2 }}>
                        {profile.submitTiming === 'june' && 'Early June submission — strong timing advantage applied'}
                        {profile.submitTiming === 'july' && 'July submission — solid timing, still competitive'}
                        {profile.submitTiming === 'september' && 'September submission — late timing penalty applied to all tiers'}
                        {profile.submitTiming === 'october' && 'October+ submission — significant late penalty applied. Many seats will already be filled.'}
                      </div>
                      <p style={{ fontSize:11, color: profile.submitTiming === 'june' || profile.submitTiming === 'july' ? '#27AE60' : '#C0392B', margin:0, opacity:0.85 }}>
                        Your tier placements already account for rolling admissions. Schools shown as targets may become reaches if you apply later than planned.
                      </p>
                    </div>
                  </div>
                )}

                {/* ── LIST HEALTH WARNINGS ── */}
                {listHealth.warnings.length > 0 && (
                  <div style={{ marginBottom:16 }}>
                    {listHealth.warnings.map((w, wi) => (
                      <div key={wi} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"11px 14px", borderRadius:10, background:dark?"rgba(245,158,11,0.08)":"rgba(245,158,11,0.06)", border:`1px solid ${dark?"rgba(245,158,11,0.2)":"rgba(245,158,11,0.2)"}`, marginBottom:6 }}>
                        <span style={{ fontSize:13, flexShrink:0 }}>⚠️</span>
                        <span style={{ fontSize:12, color:dark?"#F59E0B":"#B45309", lineHeight:1.55 }}><strong>List balance:</strong> {w.msg}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* ── YIELD PROTECTION CALLOUT ── */}
                {(() => {
                  const allSchools = [...(results.reach||[]),...(results.target||[]),...(results.safety||[])];
                  const flagged = allSchools.filter(s => s.yieldRisk);
                  if (flagged.length < 1) return null;
                  const names = flagged.map(s => s.name.split(' ').slice(0,3).join(' ')).join(', ');
                  return (
                    <div style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"12px 16px", borderRadius:10, background:dark?"rgba(220,38,38,0.07)":"rgba(220,38,38,0.04)", border:"1px solid rgba(220,38,38,0.18)", marginBottom:16 }}>
                      <span style={{ fontSize:14, flexShrink:0, marginTop:1 }}>🚨</span>
                      <div>
                        <div style={{ fontSize:12, fontWeight:700, color:"#DC2626", marginBottom:3 }}>
                          Yield protection detected on {flagged.length} school{flagged.length > 1 ? 's' : ''}
                        </div>
                        <div style={{ fontSize:12, color:c.textSub, lineHeight:1.6 }}>
                          <strong style={{ color:c.text }}>{names}</strong>{flagged.length > 1 ? ' and others' : ''} are known to weigh applicant intent heavily. Your stats place you well above their average admitted class — some adcoms interpret this as a sign you'll go elsewhere and may pass on your application. In your secondary essays, address specifically why this program appeals to you beyond rankings or location.
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {[
                  { tier:"reach",  label:"Reach Schools",  desc:"Your stats fall slightly below average — worth applying with a strong application" },
                  { tier:"target", label:"Target Schools",  desc:"Strong alignment — your stats match admitted students well" },
                  { tier:"safety", label:"Safety Schools",  desc:"Your stats sit above their averages — high-probability options" },
                ].map(({ tier, label, desc }, ti) => {
                  const list = results[tier];
                  if (!list.length) return null;
                  return (
                    <div key={tier} style={{ ...card, marginBottom:12 }} className={`fu${ti+1}`}>
                      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                        <TierPill tier={tier}/>
                        <span style={{ fontWeight:700, fontSize:15 }}>{label}</span>
                        <span style={{ marginLeft:"auto", fontSize:13, color:c.textMuted }}>
                          {isPaid ? list.length : Math.min(2, list.length)} {!isPaid && list.length > 2 ? `of ${list.length} shown` : list.length === 1 ? "school" : "schools"}
                        </span>
                      </div>
                      <p style={{ fontSize:12, color:c.textMuted, marginBottom:14 }}>{desc}</p>
                      {list.map((school, i) => {
                        const locked = !isPaid && i >= 2;
                        const gpaAbove = profile.gpa && school.avgGPA ? (parseFloat(profile.gpa) - school.avgGPA).toFixed(2) : null;
                        const mcatAbove = profile.mcat && school.avgMCAT ? parseInt(profile.mcat) - school.avgMCAT : null;
                        const isResident = profile.state === school.state;
                        const residentNote = school.residentStrength === "exclusive" ? (isResident ? "✓ In-state (major advantage)" : "⚠ Out-of-state (very competitive)") :
                                            school.residentStrength === "strong" ? (isResident ? "✓ In-state (advantage)" : null) : null;
                        const bd = school.breakdown;
                        // Build breakdown bar segments (academic, holistic, adjustments)
                        const bdParts = bd ? [
                          { label:"Academic positioning", val:bd.academic, color:c.accent },
                          { label:"Holistic factors",     val:bd.holistic, color: bd.holistic >= 0 ? "#27AE60" : "#EF4444" },
                          bd.residency !== 0 && { label:"Residency", val:bd.residency, color: bd.residency > 0 ? "#27AE60" : "#EF4444" },
                          bd.splAdj    !== 0 && { label:"Splitter fit",   val:bd.splAdj,    color: bd.splAdj > 0 ? "#8B5CF6" : "#F59E0B" },
                          bd.missionAdj !== 0 && { label:"Mission align",  val:bd.missionAdj, color: bd.missionAdj > 0 ? "#9333EA" : "#94A3B8" },
                          bd.trendAdj   !== 0 && { label:"GPA trend",      val:bd.trendAdj,   color: bd.trendAdj > 0 ? "#27AE60" : "#EF4444" },
                          bd.urimAdj    !== 0 && { label:"Background",     val:bd.urimAdj,    color:"#27AE60" },
                          bd.timing     !== 0 && { label:"App timing",     val:bd.timing,     color: bd.timing > 0 ? "#27AE60" : "#F59E0B" },
                          bd.carsAdj    !== 0 && { label:"CARS score",     val:bd.carsAdj,    color: bd.carsAdj < 0 ? "#EF4444" : "#27AE60" },
                          bd.penalty   !== 0 && { label:"Selectivity",    val:bd.penalty,    color:"#EF4444" },
                        ].filter(Boolean) : [];
                        return (
                          <div key={school.name} style={{ filter:locked?"blur(5px)":"none", pointerEvents:locked?"none":"auto", userSelect:locked?"none":"auto" }}>
                            <div className="hov-row" style={{ display:"flex", alignItems:"flex-start", gap:14 }}>
                              <span style={{ fontSize:11, fontWeight:600, color:c.textMuted, width:16, flexShrink:0, paddingTop:3 }}>{i+1}</span>
                              <div style={{ flex:1, minWidth:0 }}>
                                <div style={{ fontWeight:600, fontSize:14, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                                  {locked ? "Upgrade to see more schools" : school.name}
                                </div>
                                {!locked && (
                                  <div style={{ marginTop:5 }}>
                                    <div style={{ fontSize:12, color:c.textMuted, marginBottom: school.yieldRisk ? 4 : 6 }}>
                                      {school.state} · {school.type} · Avg GPA {school.avgGPA} · Avg MCAT {school.avgMCAT}
                                    </div>
                                    {school.yieldRisk && (
                                      <div style={{ display:"flex", alignItems:"flex-start", gap:7, padding:"6px 10px", borderRadius:8, background:school.yieldLevel==='high'?(dark?"rgba(220,38,38,0.08)":"rgba(220,38,38,0.05)"):(dark?"rgba(245,158,11,0.08)":"rgba(245,158,11,0.05)"), border:`1px solid ${school.yieldLevel==='high'?"rgba(220,38,38,0.2)":"rgba(245,158,11,0.2)"}`, marginBottom:6 }}>
                                        <span style={{ fontSize:12, flexShrink:0, marginTop:1 }}>{school.yieldLevel==='high'?"🚨":"⚠️"}</span>
                                        <div>
                                          <span style={{ fontSize:11, fontWeight:700, color:school.yieldLevel==='high'?"#DC2626":"#B45309" }}>{school.yieldLevel==='high'?"High yield risk · ":"Highly selective · "}</span>
                                          <span style={{ fontSize:11, color:c.textSub, lineHeight:1.5 }}>
                                            Your stats are well above this school's average. Schools like this are known to reject strong candidates they expect won't enroll. A strong "Why {school.name.split(' ').slice(0,2).join(' ')}" secondary can help signal genuine interest.
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                    {/* Mission match tag */}
                                    {profile.specialty && profile.specialty !== 'undecided' && (() => {
                                      const fits = (school.missionFit || 'balanced').split(',');
                                      const isPrimary = fits[0] === profile.specialty;
                                      const isPartial = !isPrimary && fits.includes(profile.specialty);
                                      if (!isPrimary && !isPartial) return null;
                                      return (
                                        <div style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 9px', borderRadius:99, background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.2)', marginBottom:6 }}>
                                          <span style={{ fontSize:10 }}>🎯</span>
                                          <span style={{ fontSize:11, fontWeight:600, color:'#9333EA' }}>{isPrimary ? 'Strong mission match' : 'Partial mission match'}</span>
                                        </div>
                                      );
                                    })()}
                                    {/* Score breakdown bar */}
                                    {bd && (
                                      <div style={{ marginBottom:7 }}>
                                        <div style={{ display:"flex", height:5, borderRadius:99, overflow:"hidden", gap:1, marginBottom:4 }}>
                                          {bdParts.map((seg, si) => {
                                            const absTotal = bdParts.reduce((s,p) => s + Math.abs(p.val), 0) || 1;
                                            const w = Math.max(4, Math.round(Math.abs(seg.val) / absTotal * 100));
                                            return <div key={si} style={{ width:`${w}%`, background: seg.color, opacity: seg.val < 0 ? 0.6 : 1 }} title={`${seg.label}: ${seg.val > 0 ? '+' : ''}${seg.val}`} />;
                                          })}
                                        </div>
                                        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                                          {bdParts.map((seg, si) => (
                                            <span key={si} style={{ fontSize:10, color:c.textMuted, display:"flex", alignItems:"center", gap:3 }}>
                                              <span style={{ width:6, height:6, borderRadius:"50%", background:seg.color, display:"inline-block", flexShrink:0 }}/>
                                              {seg.label} {seg.val > 0 ? `+${seg.val}` : seg.val}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:4 }}>
                                      {gpaAbove !== null && (
                                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background: parseFloat(gpaAbove) >= 0 ? "rgba(39,174,96,0.1)" : "rgba(239,68,68,0.08)", color: parseFloat(gpaAbove) >= 0 ? "#27AE60" : "#EF4444", fontWeight:600 }}>
                                          GPA {parseFloat(gpaAbove) >= 0 ? `+${gpaAbove}` : gpaAbove} vs avg
                                        </span>
                                      )}
                                      {mcatAbove !== null && (
                                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background: mcatAbove >= 0 ? "rgba(39,174,96,0.1)" : "rgba(239,68,68,0.08)", color: mcatAbove >= 0 ? "#27AE60" : "#EF4444", fontWeight:600 }}>
                                          MCAT {mcatAbove >= 0 ? `+${mcatAbove}` : mcatAbove} vs avg
                                        </span>
                                      )}
                                      {residentNote && (
                                        <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background: isResident ? "rgba(39,174,96,0.1)" : "rgba(239,68,68,0.08)", color: isResident ? "#27AE60" : "#EF4444", fontWeight:600 }}>
                                          {residentNote}
                                        </span>
                                      )}
                                      <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background:c.accentBg, color:c.accent, fontWeight:600 }}>
                                        Fit score: {school.sc}
                                      </span>
                                      {school.confidence && (() => {
                                        const cl = confidenceLabel(school.confidence);
                                        return (
                                          <span title={school.confidence === 'low' ? 'This placement is borderline — a change in one variable (timing, CARS, trend) could move this school to a different tier.' : school.confidence === 'moderate' ? 'Solid placement with some uncertainty at the margins.' : 'Your profile sits comfortably in this tier for this school.'} style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background:cl.bg, color:cl.color, border:`1px solid ${cl.border}`, fontWeight:600, cursor:'help' }}>
                                            {cl.text}
                                          </span>
                                        );
                                      })()}
                                      {bd && bd.splitterFit === 'boosted' && (
                                        <span title="Your MCAT or GPA imbalance is a positive signal for this school's profile." style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background:dark?"rgba(139,92,246,0.12)":"rgba(139,92,246,0.08)", color:"#7C3AED", fontWeight:600, border:"1px solid rgba(139,92,246,0.2)", cursor:"help" }}>
                                          ↑ Splitter match
                                        </span>
                                      )}
                                      {bd && bd.splitterFit === 'penalized' && (
                                        <span title="Your GPA/MCAT imbalance is a harder sell at this school." style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background:dark?"rgba(245,158,11,0.1)":"rgba(245,158,11,0.06)", color:"#B45309", fontWeight:600, border:"1px solid rgba(245,158,11,0.2)", cursor:"help" }}>
                                          ↓ Splitter mismatch
                                        </span>
                                      )}
                                      {school.yieldRisk && (() => {
                                        const isHigh = school.yieldLevel === 'high';
                                        const bg = isHigh ? (dark?"rgba(220,38,38,0.12)":"rgba(220,38,38,0.08)") : (dark?"rgba(245,158,11,0.12)":"rgba(245,158,11,0.08)");
                                        const col = isHigh ? "#DC2626" : "#B45309";
                                        const bdr = isHigh ? "1px solid rgba(220,38,38,0.3)" : "1px solid rgba(245,158,11,0.3)";
                                        return (
                                          <span style={{ fontSize:11, padding:"2px 8px", borderRadius:99, background:bg, color:col, fontWeight:700, border:bdr, cursor:"default", letterSpacing:"0.01em" }}>
                                            {isHigh ? "⚠ High yield risk" : "⚠ Highly selective"}
                                          </span>
                                        );
                                      })()}
                                    </div>
                                  </div>
                                )}
                              </div>
                              {!locked && (
                                <div style={{ textAlign:"right", flexShrink:0 }}>
                                  <div style={{ fontSize:11, color:c.textMuted }}>Secondary</div>
                                  <div style={{ fontWeight:700, fontSize:14, color:school.fee === 0 ? "#27AE60" : c.accent }}>{school.fee === 0 ? "Free!" : `${school.fee}`}</div>
                                </div>
                              )}
                              {!isPaid && i === 2 && (
                                <button style={{ ...btnP, fontSize:12, padding:"9px 14px", whiteSpace:"nowrap", flexShrink:0, filter:"none", pointerEvents:"auto" }} className="hov-btn"
                                  onClick={() => { setPaywallContext("list"); setShowPaywall(true); }}>
                                  Unlock all →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

                {/* Upgrade CTA for free users */}
                {!isPaid && (
                  <div style={{ ...card, background:c.accentBg, border:`1px solid ${c.accentBorder}`, padding:"28px 28px", textAlign:"center" }}>
                    <div style={{ fontWeight:800, fontSize:17, letterSpacing:"-0.03em", marginBottom:8 }}>
                      See your full list + unlock AI essay writer
                    </div>
                    <p style={{ fontSize:14, color:c.textSub, marginBottom:18, lineHeight:1.65 }}>
                      You're seeing {Math.min(2, results.reach.length) + Math.min(2, results.target.length) + Math.min(2, results.safety.length)} of {total} schools. Upgrade to unlock the full list, unlimited AI essays, and your application dashboard.
                    </p>
                    <button style={{ ...btnP, fontSize:15, padding:"14px 36px" }} className="hov-btn"
                      onClick={() => { setPaywallContext("list"); setShowPaywall(true); }}>
                      Unlock full access — $49
                    </button>
                    <p style={{ fontSize:11, color:c.textMuted, marginTop:10 }}>One-time · No subscription · Includes AI essay writer</p>
                  </div>
                )}
              </div>
            )}

            {/* ── ESSAY WRITER TAB ── */}
            {tab === "essays" && (
              <div className="fu">

                {/* Free essay hint banner */}
                {!isPaid && !freeEssayUsed && (
                  <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 18px", borderRadius:12, background:dark?"rgba(255,200,0,0.08)":"rgba(245,158,11,0.07)", border:`1px solid ${dark?"rgba(255,200,0,0.2)":"rgba(245,158,11,0.22)"}`, marginBottom:16 }}>
                    <span style={{ fontSize:18 }}>🎁</span>
                    <div>
                      <span style={{ fontSize:13, fontWeight:600, color:"#D97706" }}>1 free AI essay included. </span>
                      <span style={{ fontSize:13, color:c.textSub }}>We'll pre-select your top school. Fill in your story bank below to make it personal, then generate.</span>
                    </div>
                  </div>
                )}

                {/* Story bank */}
                <div style={{ ...card, marginBottom:16 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                    <span style={{ fontWeight:700, fontSize:15 }}>Your Story Bank</span>
                    {filledCount > 0 && (
                      <span style={{ fontSize:11, fontWeight:600, padding:"2px 9px", borderRadius:99, background:c.accentBg, color:c.accent, border:`1px solid ${c.accentBorder}` }}>{filledCount}/{STORY_QUESTIONS.length} answered</span>
                    )}
                  </div>
                  <p style={{ fontSize:13, color:c.textMuted, marginBottom:16, lineHeight:1.6 }}>
                    Answer as many or as few as you want. The more you share, the more personalized your essays will be. Your answers save automatically.
                  </p>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {STORY_QUESTIONS.map(q => {
                      const isOpen = expandedQ === q.id;
                      const filled = storyBank[q.id] && storyBank[q.id].trim().length > 20;
                      return (
                        <div key={q.id} style={{ border:`1px solid ${filled?c.accentBorder:c.border}`, borderRadius:12, overflow:"hidden", transition:"border-color 0.2s" }}>
                          <button onClick={() => setExpandedQ(isOpen ? null : q.id)} style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 16px", background:filled?c.accentBg:c.bgSub, border:"none", cursor:"pointer", fontFamily:"inherit", gap:12 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                              <div style={{ width:20, height:20, borderRadius:"50%", background:filled?c.accent:c.border, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"background 0.2s" }}>
                                {filled
                                  ? <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                  : <span style={{ width:6, height:6, borderRadius:"50%", background:c.textMuted, display:"block" }} />}
                              </div>
                              <span style={{ fontSize:13, fontWeight:600, color:filled?c.accent:c.text }}>{q.label}</span>
                            </div>
                            <span style={{ fontSize:11, color:c.textMuted }}>{isOpen?"▲":"▼"}</span>
                          </button>
                          {isOpen && (
                            <div style={{ padding:"0 16px 16px", background:c.bgCard }}>
                              <p style={{ fontSize:13, color:c.textSub, lineHeight:1.6, margin:"12px 0 10px", fontStyle:"italic" }}>{q.prompt}</p>
                              <StoryTextarea
                                id={q.id}
                                initialValue={storyBank[q.id]||""}
                                onCommit={handleStoryChange}
                                placeholder="Write freely — specific and honest answers produce the best essays..."
                                inputStyle={{ ...inp, minHeight:100, fontSize:14 }}
                                className="inp-f"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Essay generator — gated for free users who've used their essay */}
                {!isPaid && freeEssayUsed && !generatedEssay ? (
                  <EssayPaywallCard />
                ) : (
                  <div style={{ ...card, marginBottom:16 }}>
                    <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>Generate a Secondary Essay</div>
                    <p style={{ fontSize:13, color:c.textMuted, marginBottom:20, lineHeight:1.55 }}>
                      {!isPaid
                        ? `Your free essay will be written for your top school: ${topSchool?.name || "your best match"}. Upgrade to choose any school.`
                        : "Pick a school and prompt. The AI uses your story bank to write a draft that sounds like you."}
                    </p>

                    {/* Free users: pre-selected top school */}
                    {!isPaid && topSchool && (
                      <div style={{ marginBottom:20 }}>
                        <Lbl>School</Lbl>
                        <div style={{ display:"inline-flex", alignItems:"center", gap:10, padding:"10px 16px", borderRadius:12, background:c.accentBg, border:`1px solid ${c.accentBorder}` }}>
                          <span style={{ fontSize:14, fontWeight:600, color:c.accent }}>{topSchool.name}</span>
                          <TierPill tier={topSchool.tier || "target"} />
                        </div>
                      </div>
                    )}

                    {/* Paid users: pick any school */}
                    {isPaid && (
                      <>
                        <Lbl>Select a school</Lbl>
                        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:20 }}>
                          {allSchools.map(school => (
                            <button key={school.name}
                              onClick={() => { setSelectedSchool(school); setSelectedPrompt(null); setGeneratedEssay(""); }}
                              style={{ padding:"7px 13px", border:`1px solid ${selectedSchool?.name===school.name?c.accentBorder:c.border}`, borderRadius:99, fontSize:12, fontWeight:500, cursor:"pointer", fontFamily:"inherit", background:selectedSchool?.name===school.name?c.accentBg:c.bgSub, color:selectedSchool?.name===school.name?c.accent:c.textSub, transition:"all 0.15s" }}>
                              {school.name}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Prompt selector — free uses topSchool prompts, paid uses selected school */}
                    {(isPaid ? selectedSchool : topSchool) && (
                      <>
                        <Lbl>Select a prompt</Lbl>
                        <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
                          {(isPaid ? prompts : freeSchoolPrompts).map(p => (
                            <button key={p.id}
                              onClick={() => { setSelectedPrompt(p); setGeneratedEssay(""); }}
                              style={{ padding:"13px 16px", border:`1px solid ${selectedPrompt?.id===p.id?c.accentBorder:c.border}`, borderRadius:12, fontSize:13, fontWeight:500, cursor:"pointer", fontFamily:"inherit", background:selectedPrompt?.id===p.id?c.accentBg:c.bgSub, color:selectedPrompt?.id===p.id?c.accent:c.text, transition:"all 0.15s", textAlign:"left", lineHeight:1.5 }}>
                              <div style={{ fontWeight:600, marginBottom:3 }}>{p.label}</div>
                              <div style={{ fontSize:12, color:c.textMuted }}>{p.prompt}</div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Auto-set school for free users when prompt selected */}
                    {!isPaid && !selectedSchool && topSchool && (() => { if (!selectedSchool) setTimeout(() => setSelectedSchool(topSchool), 0); return null; })()}

                    {selectedPrompt && (
                      <button style={{ ...btnP, width:"100%", fontSize:15, padding:15 }} className="hov-btn"
                        disabled={essayLoading} onClick={() => { if (!isPaid) setSelectedSchool(topSchool); generateEssay(); }}>
                        {essayLoading ? "Writing your essay..." : isPaid ? "Generate essay →" : "Generate my free essay →"}
                      </button>
                    )}

                    {essayLoading && <div style={{ height:3, borderRadius:99, overflow:"hidden", background:c.border, marginTop:12 }}><div className="shimmer" style={{ height:"100%" }} /></div>}
                    {essayError && <p style={{ fontSize:13, color:"#C0392B", marginTop:12 }}>{essayError}</p>}
                  </div>
                )}

                {/* Generated essay output */}
                {generatedEssay && (
                  <div style={{ ...card, border:`1px solid ${c.accentBorder}`, background:c.accentBg }}>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:10 }}>
                      <div>
                        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
                          <span style={{ fontWeight:700, fontSize:15 }}>Your Draft</span>
                          <span style={{ fontSize:11, fontWeight:600, padding:"2px 8px", borderRadius:99, background:c.accent, color:"#fff" }}>AI Generated</span>
                        </div>
                        <p style={{ fontSize:12, color:c.textMuted }}>
                          {(selectedSchool || topSchool)?.name} · {selectedPrompt?.label}
                        </p>
                      </div>
                      <button onClick={() => navigator.clipboard?.writeText(generatedEssay)} style={{ ...btnG, fontSize:12, padding:"8px 14px" }} className="hov-ghost">Copy</button>
                    </div>
                    <div style={{ background:c.bgCard, border:`1px solid ${c.border}`, borderRadius:12, padding:20 }}>
                      <p style={{ fontSize:14, lineHeight:1.85, color:c.text, whiteSpace:"pre-wrap" }}>{generatedEssay}</p>
                    </div>
                    <div style={{ display:"flex", justifyContent:"space-between", marginTop:14, flexWrap:"wrap", gap:8 }}>
                      <p style={{ fontSize:12, color:c.textMuted }}>
                        {generatedEssay.split(/\s+/).filter(Boolean).length} words · Starting draft — personalize with your own specific details
                      </p>
                      {isPaid && (
                        <button style={{ ...btnP, fontSize:12, padding:"8px 16px" }} className="hov-btn" onClick={generateEssay}>Regenerate</button>
                      )}
                    </div>
                    {/* Post-essay upgrade nudge for free users */}
                    {!isPaid && freeEssayUsed && (
                      <div style={{ marginTop:16, padding:"18px 20px", borderRadius:12, background:c.bgCard, border:`1px solid ${c.border}`, textAlign:"center" }}>
                        <p style={{ fontSize:13, color:c.textSub, marginBottom:12 }}>
                          That was your 1 free essay. <b style={{ color:c.text }}>Like the result?</b> Upgrade to generate unlimited drafts for all {total} schools on your list.
                        </p>
                        <button style={{ ...btnP, fontSize:14, padding:"12px 28px" }} className="hov-btn"
                          onClick={() => { setPaywallContext("essay"); setShowPaywall(true); }}>
                          Unlock unlimited essays — $49
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          

            {/* ── TRIMMED SCHOOLS CALLOUT ── */}
            {tab === "list" && isPaid && results.trimmed && (() => {
              const trimmedCount = (results.trimmed.reach?.length || 0) + (results.trimmed.target?.length || 0) + (results.trimmed.safety?.length || 0);
              if (trimmedCount === 0) return null;
              const savedFees = [...(results.trimmed.reach||[]), ...(results.trimmed.target||[]), ...(results.trimmed.safety||[])].reduce((s, sch) => s + (sch.fee || 75), 0);
              const shownCount = (results.reach?.length||0) + (results.target?.length||0) + (results.safety?.length||0);
              return (
                <div style={{ marginTop:8, padding:'14px 18px', borderRadius:12, background:dark?'rgba(39,174,96,0.06)':'rgba(39,174,96,0.04)', border:'1px solid rgba(39,174,96,0.18)', display:'flex', alignItems:'flex-start', gap:12 }}>
                  <span style={{ fontSize:20, flexShrink:0, marginTop:1 }}>✂️</span>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:'#27AE60', marginBottom:4 }}>
                      {trimmedCount} school{trimmedCount===1?'':'s'} held back to stay within your budget
                    </div>
                    <p style={{ fontSize:12, color:dark?'rgba(39,174,96,0.8)':'#2E7D52', margin:0, lineHeight:1.65 }}>
                      {trimmedCount} additional school{trimmedCount===1?'':'s'} passed our scoring threshold but were removed to keep your list focused and affordable. Applying to all of them would add an estimated <strong>${savedFees.toLocaleString()}</strong> in secondary fees with diminishing returns. Your list of {shownCount} schools is optimized for selectivity coverage and budget.
                    </p>
                    <p style={{ fontSize:11, color:dark?'rgba(39,174,96,0.65)':'#3A8C5C', margin:'6px 0 0', lineHeight:1.5 }}>
                      Caps: {LIST_CAPS.reach} reaches · {LIST_CAPS.target} targets · {LIST_CAPS.safety} safeties — ranked by your best-fit score within each tier.
                    </p>
                  </div>
                </div>
              );
            })()}

          {/* ── FEE ROI OPTIMIZER TAB ── */}
          {tab === "roi" && (() => {
            const allSchools = [
              ...results.reach.map(s => ({ ...s, tier:'reach' })),
              ...results.target.map(s => ({ ...s, tier:'target' })),
              ...results.safety.map(s => ({ ...s, tier:'safety' })),
            ];
            const estPAccept = (school) => {
              const sc = school.sc;
              if (school.tier === 'safety') return Math.min(0.82, 0.45 + (sc - 115) / 150);
              if (school.tier === 'target') return Math.min(0.38, 0.12 + (sc - 70) / 250);
              return Math.min(0.12, 0.03 + (sc - 30) / 700);
            };
            const withROI = allSchools.map(s => {
              const fee = s.fee || 75;
              const pAccept = estPAccept(s);
              const roi = fee > 0 ? (pAccept / fee * 1000) : pAccept * 10;
              return { ...s, fee, pAccept, roi: Math.round(roi * 10) / 10 };
            }).sort((a, b) => b.roi - a.roi);

            // ── Budget-optimal selection ─────────────────────────────────────
            // Greedy knapsack: sort by ROI desc, keep adding schools until
            // budget is exhausted. Guarantees each school that passes the
            // cut is the highest expected-value school per dollar available.
            const budget = profile.budget ? parseInt(profile.budget) : 0;
            const budgetOptimal = [];
            const budgetExcluded = [];
            if (budget > 0) {
              let spent = 0;
              // Always include safeties first (they're cheap insurance)
              const safeties = withROI.filter(s => s.tier === 'safety');
              const others   = withROI.filter(s => s.tier !== 'safety');
              [...safeties, ...others].forEach(s => {
                if (spent + s.fee <= budget) {
                  budgetOptimal.push(s);
                  spent += s.fee;
                } else {
                  budgetExcluded.push(s);
                }
              });
            }
            const budgetSpent   = budgetOptimal.reduce((s, r) => s + r.fee, 0);
            const budgetRemain  = budget > 0 ? budget - budgetSpent : 0;

            const tierColors = {
              reach:  { bg:'rgba(239,68,68,0.08)',  text:'#DC2626', border:'rgba(239,68,68,0.2)'  },
              target: { bg:'rgba(74,108,247,0.08)', text:'#4A6CF7', border:'rgba(74,108,247,0.2)' },
              safety: { bg:'rgba(39,174,96,0.08)',  text:'#27AE60', border:'rgba(39,174,96,0.2)'  },
            };
            const maxROI = withROI[0]?.roi || 1;
            const totalFees = withROI.reduce((sum, s) => sum + s.fee, 0);
            const avgAdmit  = withROI.length ? Math.round(withROI.reduce((s,r)=>s+r.pAccept,0)/withROI.length*100) : 0;
            const bottom3Save = withROI.slice(-3).reduce((s,r)=>s+r.fee,0);
            const bestSchool  = withROI[0] ? withROI[0].name.split(' ').slice(0,3).join(' ') : '—';
            return (
              <div className="fu">
                <div style={{ marginBottom:20 }}>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:8 }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700, color:c.accent, letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:4 }}>Fee ROI Optimizer</div>
                      <p style={{ fontSize:13, color:c.textSub, lineHeight:1.6, maxWidth:520 }}>
                        Every secondary costs $50–$110. This ranks your schools by <strong>expected value per dollar</strong> — so if you need to cut your list, you cut the lowest-ROI schools first.
                      </p>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontSize:22, fontWeight:800, color:c.text }}>${totalFees.toLocaleString()}</div>
                      <div style={{ fontSize:11, color:c.textMuted }}>Total secondary fees</div>
                    </div>
                  </div>
                  <div style={{ padding:'10px 14px', borderRadius:10, background:c.accentBg, border:`1px solid ${c.accentBorder}`, display:'flex', alignItems:'flex-start', gap:8 }}>
                    <span style={{ fontSize:13 }}>💡</span>
                    <p style={{ fontSize:12, color:c.accent, margin:0, lineHeight:1.6 }}>
                      <strong>How to use this:</strong> Focus your time on high-ROI schools. Low-ROI schools cost the most for the least realistic chance. Consider cutting the bottom of your list to save fees and writing time.
                    </p>
                  </div>
                </div>
                {/* ── BUDGET MODE ── only renders when budget is set */}
                {budget > 0 && (
                  <div style={{ marginBottom:20, padding:'16px 20px', borderRadius:12, border:`1px solid ${budgetExcluded.length > 0 ? 'rgba(74,108,247,0.25)' : 'rgba(39,174,96,0.25)'}`, background: budgetExcluded.length > 0 ? c.accentBg : 'rgba(39,174,96,0.05)' }}>
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:12 }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700, color: budgetExcluded.length > 0 ? c.accent : '#27AE60', letterSpacing:'0.03em', textTransform:'uppercase', marginBottom:4 }}>
                          💵 Budget Mode — ${budget.toLocaleString()} limit
                        </div>
                        <p style={{ fontSize:12, color:c.textSub, margin:0, lineHeight:1.6 }}>
                          {budgetExcluded.length === 0
                            ? `Your entire list fits within budget. You have $${budgetRemain.toLocaleString()} remaining.`
                            : `Optimal ${budgetOptimal.length}-school selection that maximizes your expected acceptance within your $${budget.toLocaleString()} budget. ${budgetExcluded.length} school${budgetExcluded.length===1?'':' s'} were cut.`
                          }
                        </p>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontSize:20, fontWeight:800, color: budgetExcluded.length > 0 ? c.accent : '#27AE60' }}>${budgetSpent.toLocaleString()}</div>
                        <div style={{ fontSize:11, color:c.textMuted }}>of ${budget.toLocaleString()} used</div>
                      </div>
                    </div>
                    {/* Budget bar */}
                    <div style={{ height:6, borderRadius:99, background:dark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.07)', overflow:'hidden', marginBottom:12 }}>
                      <div style={{ height:'100%', width:`${Math.min(100, Math.round(budgetSpent/budget*100))}%`, background: budgetExcluded.length > 0 ? c.accent : '#27AE60', borderRadius:99, transition:'width 0.5s' }} />
                    </div>
                    {/* Schools to keep */}
                    {budgetExcluded.length > 0 && (
                      <div>
                        <div style={{ fontSize:11, fontWeight:700, color:'#27AE60', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:6 }}>✓ Keep these {budgetOptimal.length} schools</div>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 }}>
                          {budgetOptimal.map(s => (
                            <span key={s.name} style={{ fontSize:11, fontWeight:600, padding:'4px 10px', borderRadius:99, background:'rgba(39,174,96,0.1)', color:'#27AE60', border:'1px solid rgba(39,174,96,0.25)' }}>
                              {s.name.split(' ').slice(0,3).join(' ')} · ${s.fee}
                            </span>
                          ))}
                        </div>
                        <div style={{ fontSize:11, fontWeight:700, color:'#DC2626', letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:6 }}>✂ Cut these {budgetExcluded.length} schools</div>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                          {budgetExcluded.map(s => (
                            <span key={s.name} style={{ fontSize:11, fontWeight:600, padding:'4px 10px', borderRadius:99, background:'rgba(220,38,38,0.07)', color:'#DC2626', border:'1px solid rgba(220,38,38,0.2)' }}>
                              {s.name.split(' ').slice(0,3).join(' ')} · ${s.fee}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display:'flex', flexDirection:'column', gap:0, borderRadius:12, overflow:'hidden', border:`1px solid ${c.border}` }}>
                  <div style={{ display:'grid', gridTemplateColumns:'2fr 80px 70px 100px 140px', padding:'10px 16px', background:dark?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.03)', borderBottom:`1px solid ${c.border}` }}>
                    {['School','Tier','Fee','Est. Admit %','ROI Score'].map(h => (
                      <div key={h} style={{ fontSize:11, fontWeight:700, color:c.textMuted, letterSpacing:'0.04em', textTransform:'uppercase' }}>{h}</div>
                    ))}
                  </div>
                  {withROI.map((s, i) => {
                    const isLocked = !isPaid && i >= 5;
                    const isBudgetCut = budget > 0 && budgetExcluded.some(ex => ex.name === s.name);
                    const tc = tierColors[s.tier];
                    const roiPct = s.roi / maxROI;
                    return (
                      <div key={s.name} style={{ display:'grid', gridTemplateColumns:'2fr 80px 70px 100px 140px', padding:'12px 16px', borderBottom:i < withROI.length-1 ? `1px solid ${c.border}` : 'none', background: isBudgetCut ? (dark?'rgba(220,38,38,0.05)':'rgba(220,38,38,0.03)') : i%2===0?'transparent':dark?'rgba(255,255,255,0.015)':'rgba(0,0,0,0.012)', filter:isLocked?'blur(5px)':'none', userSelect:isLocked?'none':'auto', opacity: isBudgetCut ? 0.6 : 1 }}>
                        <div>
                          <div style={{ fontSize:13, fontWeight:600, color: isBudgetCut ? '#DC2626' : c.text, display:'flex', alignItems:'center', gap:6 }}>
                            {s.name}
                            {isBudgetCut && <span style={{ fontSize:10, fontWeight:700, color:'#DC2626', background:'rgba(220,38,38,0.1)', padding:'1px 6px', borderRadius:99, border:'1px solid rgba(220,38,38,0.2)' }}>✂ cut</span>}
                          </div>
                          <div style={{ fontSize:11, color:c.textMuted }}>{s.state} · {s.type}</div>
                        </div>
                        <div><span style={{ fontSize:11, fontWeight:700, padding:'3px 8px', borderRadius:99, background:tc.bg, color:tc.text, border:`1px solid ${tc.border}`, textTransform:'capitalize' }}>{s.tier}</span></div>
                        <div style={{ fontSize:13, fontWeight:600, color:c.text }}>{s.fee === 0 ? 'Free' : `$${s.fee}`}</div>
                        <div style={{ fontSize:13, fontWeight:600, color:s.pAccept > 0.3 ? '#27AE60' : s.pAccept > 0.1 ? c.text : c.textMuted }}>{Math.round(s.pAccept * 100)}%</div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ flex:1, height:6, borderRadius:99, background:dark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.06)', overflow:'hidden' }}>
                            <div style={{ height:'100%', width:`${Math.round(roiPct*100)}%`, background:roiPct > 0.66 ? '#27AE60' : roiPct > 0.33 ? c.accent : '#F59E0B', borderRadius:99 }} />
                          </div>
                          <span style={{ fontSize:12, fontWeight:700, color:c.textSub, minWidth:28 }}>{s.roi}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {!isPaid && withROI.length > 5 && (
                  <div style={{ padding:'20px 24px', background:c.bgCard, border:`1px solid ${c.border}`, borderTop:'none', borderRadius:'0 0 12px 12px', textAlign:'center' }}>
                    <div style={{ fontSize:14, fontWeight:700, color:c.text, marginBottom:6 }}>{withROI.length - 5} more schools hidden</div>
                    <p style={{ fontSize:13, color:c.textSub, marginBottom:14 }}>Unlock the full ROI table — know exactly which schools to cut.</p>
                    <button style={{ ...btnP, fontSize:14, padding:'11px 28px' }} className="hov-btn" onClick={() => { setPaywallContext("list"); setShowPaywall(true); }}>Unlock full optimizer — $49</button>
                  </div>
                )}
                {isPaid && (
                  <div style={{ marginTop:16, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
                    {[
                      { label:'Best ROI school', val:bestSchool },
                      { label:'Avg est. admit rate', val:avgAdmit+'%' },
                      { label:'Savings if you cut bottom 3', val:'$'+bottom3Save },
                    ].map(({ label, val }) => (
                      <div key={label} style={{ ...card, padding:'16px 18px', textAlign:'center' }}>
                        <div style={{ fontSize:18, fontWeight:800, color:c.text, marginBottom:4 }}>{val}</div>
                        <div style={{ fontSize:11, color:c.textMuted, fontWeight:500 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          </div>
          {showPaywall && <Paywall context={paywallContext} />}
        </div>
      );
    };
    return <ResultsPage />;
  }

  /* ══════════════════════════════════════════════════════════════
     DASHBOARD PAGE
  ══════════════════════════════════════════════════════════════ */
  if (page === "dashboard") {
    if (!currentUser) { setTimeout(() => setPage("auth"), 0); return null; }
    const DashboardPage = () => {
      // dashTab & setDashTab come from parent scope — stable across re-renders

      const allTracked = results ? [...results.reach,...results.target,...results.safety].map(s => ({ ...s, tracking: tracker[s.name]||{ status:"Not Applied", notes:"", tier:s.tier||"" } })) : [];
      const statusCounts = APP_STATUSES.reduce((acc,st) => { acc[st]=(allTracked.filter(s=>s.tracking.status===st).length); return acc; }, {});
      const filledStories = STORY_QUESTIONS.filter(q=>storyBank[q.id]&&storyBank[q.id].trim().length>20).length;

      const updateStatus = (schoolName, status) => setTracker(prev => ({ ...prev, [schoolName]:{ ...prev[schoolName], status } }));
      const updateNotes  = (schoolName, notes)  => setTracker(prev => ({ ...prev, [schoolName]:{ ...prev[schoolName], notes } }));

      const appliedCount    = allTracked.filter(s=>!["Not Applied"].includes(s.tracking.status)).length;
      const interviewCount  = allTracked.filter(s=>["Interview Invited","Interview Scheduled"].includes(s.tracking.status)).length;
      const acceptedCount   = allTracked.filter(s=>s.tracking.status==="Accepted").length;
      const highlights = [
        { label:"Total Schools", value: allTracked.length, sub: allTracked.length > 0 ? `${results?.reach?.length||0} reach · ${results?.target?.length||0} target · ${results?.safety?.length||0} safety` : "Build your list to start", cta: allTracked.length === 0 ? () => goToForm() : null, ctaLabel: "Build list →" },
        { label:"Applied", value: appliedCount, sub: appliedCount === 0 ? "Mark schools as you apply" : `of ${allTracked.length} schools`, cta: appliedCount === 0 ? () => setDashTab("tracker") : null, ctaLabel: "Open tracker →" },
        { label:"Interviews", value: interviewCount, sub: interviewCount === 0 ? "Prep for every school now" : `invitation${interviewCount===1?'':'s'} received`, cta: interviewCount === 0 ? () => setDashTab("interview") : null, ctaLabel: "Interview Prep →" },
        { label:"Accepted", value: acceptedCount, sub: acceptedCount === 0 ? "You've got this — keep going" : `acceptance${acceptedCount===1?'':'s'}` + " 🎉", cta: null, ctaLabel: null },
      ];

      const dashNavItems = [
        { id:"overview",  label:"Overview",         icon:"◉" },
        { id:"tracker",   label:"Tracker",           icon:"📋" },
        { id:"advisor",   label:"AI Advisor",        icon:"🧠" },
        { id:"interview", label:"Interview Prep",    icon:"🎤" },
        { id:"stories",   label:"Story Bank",        icon:"✍️" },
        { id:"profile",   label:"My Profile",        icon:"👤" },
      ];
      const dashTabBtn = (id, label) => null; // legacy — not used

      const firstName = currentUser?.name ? currentUser.name.split(" ")[0] : "there";

      return (
        <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh", display:"flex", flexDirection:"column" }}>
          <style>{globalCss}</style>

          {/* ── TOP NAV ── */}
          <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 28px",
            borderBottom:`1px solid ${c.border}`, background:c.bg, position:"sticky", top:0, zIndex:100,
            backdropFilter:"blur(16px)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:24 }}>
              <Logo />
              <div style={{ height:18, width:1, background:c.border }} />
              {/* Breadcrumb tab label */}
              <span style={{ fontSize:13, fontWeight:600, color:c.textSub }}>
                {dashNavItems.find(n => n.id === dashTab)?.label || "Overview"}
              </span>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              {results && (
                <button onClick={() => setPage("results")}
                  style={{ fontSize:13, fontWeight:600, color:c.accent, background:c.accentBg,
                    border:`1px solid ${c.accentBorder}`, borderRadius:8, padding:"7px 14px",
                    cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}
                  className="hov-ghost">
                  View my list →
                </button>
              )}
              {!isPaid && (
                <button onClick={() => setShowPaywall(true)}
                  style={{ ...btnP, fontSize:13, padding:"7px 16px",
                    background:"linear-gradient(135deg,#4A6CF7,#7C3AED)" }}
                  className="hov-btn">
                  Upgrade — $49
                </button>
              )}
              <AvatarMenu links={[
                results && { icon:"📋", label:"My school list", action:() => setPage("results") },
                { icon:"🏠", label:"Home", action:() => setPage("home") },
              ].filter(Boolean)} />
            </div>
          </nav>

          {/* ── BODY: sidebar + content ── */}
          <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

            {/* ── SIDEBAR ── */}
            <aside style={{ width:220, flexShrink:0, borderRight:`1px solid ${c.border}`,
              padding:"24px 12px", display:"flex", flexDirection:"column", gap:4,
              position:"sticky", top:64, height:"calc(100vh - 64px)", overflowY:"auto",
              background:c.bg }}>

              {/* User card */}
              <div style={{ padding:"12px 14px", marginBottom:16, borderRadius:12,
                background:c.bgSub, border:`1px solid ${c.border}` }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:34, height:34, borderRadius:"50%", flexShrink:0,
                    background:`linear-gradient(135deg,${c.accent},#7C3AED)`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:13, fontWeight:800, color:"white" }}>
                    {firstName[0]?.toUpperCase()}
                  </div>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:c.text,
                      whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{firstName}</div>
                    <div style={{ fontSize:11, color:c.textMuted }}>
                      {isPaid ? "✓ Full Access" : "Free plan"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Nav items */}
              {dashNavItems.map(({ id, label, icon }) => {
                const active = dashTab === id;
                return (
                  <button key={id} onClick={() => setDashTab(id)}
                    style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px",
                      borderRadius:10, border:"none", fontFamily:"inherit", cursor:"pointer",
                      fontSize:13, fontWeight: active ? 700 : 500,
                      color: active ? c.accent : c.textSub,
                      background: active ? c.accentBg : "transparent",
                      transition:"all 0.15s", textAlign:"left", width:"100%" }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = c.bgSub; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
                    <span style={{ fontSize:16, width:20, textAlign:"center" }}>{icon}</span>
                    {label}
                    {id === "interview" && (
                      <span style={{ marginLeft:"auto", fontSize:9, fontWeight:700, padding:"2px 5px",
                        borderRadius:4, background:"#7C3AED22", color:"#7C3AED", letterSpacing:"0.05em" }}>NEW</span>
                    )}
                  </button>
                );
              })}

              {/* Divider */}
              <div style={{ height:1, background:c.border, margin:"8px 0" }} />

              {/* Quick actions */}
              <button onClick={() => goToForm()}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px",
                  borderRadius:10, border:"none", fontFamily:"inherit", cursor:"pointer",
                  fontSize:13, fontWeight:500, color:c.textMuted, background:"transparent",
                  transition:"all 0.15s", textAlign:"left", width:"100%" }}
                onMouseEnter={e => e.currentTarget.style.background = c.bgSub}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <span style={{ fontSize:16, width:20, textAlign:"center" }}>✏️</span>
                Edit my profile
              </button>
              <button onClick={() => setPage("home")}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px",
                  borderRadius:10, border:"none", fontFamily:"inherit", cursor:"pointer",
                  fontSize:13, fontWeight:500, color:c.textMuted, background:"transparent",
                  transition:"all 0.15s", textAlign:"left", width:"100%" }}
                onMouseEnter={e => e.currentTarget.style.background = c.bgSub}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <span style={{ fontSize:16, width:20, textAlign:"center" }}>🏠</span>
                Home
              </button>

              {/* Upgrade nudge */}
              {!isPaid && (
                <div style={{ marginTop:"auto", padding:"14px", borderRadius:12,
                  background:"linear-gradient(135deg,rgba(74,108,247,0.08),rgba(124,58,237,0.08))",
                  border:`1px solid ${c.accentBorder}` }}>
                  <div style={{ fontSize:12, fontWeight:700, color:c.accent, marginBottom:4 }}>🔒 Full Access</div>
                  <div style={{ fontSize:11, color:c.textSub, lineHeight:1.5, marginBottom:10 }}>
                    Unlock your complete school list, AI essays, and interview prep.
                  </div>
                  <button onClick={() => setShowPaywall(true)}
                    style={{ ...btnP, width:"100%", fontSize:12, padding:"8px 0",
                      background:"linear-gradient(135deg,#4A6CF7,#7C3AED)" }}
                    className="hov-btn">
                    Upgrade — $49
                  </button>
                </div>
              )}
            </aside>

            {/* ── MAIN CONTENT ── */}
            <main style={{ flex:1, padding:"36px 40px 80px", overflowY:"auto", minWidth:0 }}>

            {/* ── OVERVIEW HEADER ── */}
            {dashTab === "overview" && (
              <div className="fu" style={{ marginBottom:32 }}>
                <h1 style={{ fontSize:26, fontWeight:900, letterSpacing:"-0.04em", marginBottom:6 }}>
                  {results
                    ? `Hey ${firstName}, here's your cycle overview.`
                    : `Hey ${firstName}, let's build your list.`}
                </h1>
                <p style={{ fontSize:14, color:c.textSub }}>
                  {profile.gpa && `GPA ${profile.gpa}`}
                  {profile.mcat && ` · MCAT ${profile.mcat}`}
                  {profile.state && ` · ${profile.state}`}
                  {profile.appType && ` · ${profile.appType}`}
                  {(profile.gpa || profile.mcat) && (
                    <button onClick={() => goToForm()} style={{ background:"none", border:"none",
                      color:c.accent, cursor:"pointer", fontSize:12, fontFamily:"inherit",
                      marginLeft:8, fontWeight:600 }}>Edit →</button>
                  )}
                </p>
              </div>
            )}

            {/* ── NON-OVERVIEW HEADER ── */}
            {dashTab !== "overview" && (
              <div className="fu" style={{ marginBottom:32 }}>
                <h1 style={{ fontSize:26, fontWeight:900, letterSpacing:"-0.04em", marginBottom:6 }}>
                  {dashNavItems.find(n => n.id === dashTab)?.label}
                </h1>
              </div>
            )}

            {/* Stat tiles — overview only */}
            {dashTab === "overview" && (
              <div className="fu1" style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12, marginBottom:28 }}>
                {highlights.map(h => (
                  <div key={h.label} onClick={h.cta || undefined}
                    style={{ ...card, padding:"22px 24px", cursor:h.cta?"pointer":"default",
                      display:"flex", alignItems:"center", gap:18, transition:"all 0.2s" }}
                    className={h.cta ? "hov-card" : ""}>
                    <div style={{ textAlign:"left" }}>
                      <div style={{ fontSize:36, fontWeight:900, letterSpacing:"-0.04em",
                        color:h.value>0?c.accent:c.textMuted, lineHeight:1 }}>{h.value}</div>
                    </div>
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:c.text }}>{h.label}</div>
                      <div style={{ fontSize:12, color:c.textSub, marginTop:2, lineHeight:1.4 }}>{h.sub}</div>
                      {h.cta && h.value===0 && (
                        <button onClick={e=>{e.stopPropagation();h.cta();}}
                          style={{ marginTop:6, fontSize:12, fontWeight:600, color:c.accent,
                            background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", padding:0 }}>
                          {h.ctaLabel}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* OVERVIEW TAB */}
            {dashTab==="overview" && (
              <div className="fu">

                {/* ── Empty state — no school list yet ── */}
                {!results && (
                  <div style={{ ...card, padding:"56px 32px", textAlign:"center", marginBottom:16 }}>
                    <div style={{ fontSize:48, marginBottom:20 }}>🎯</div>
                    <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:"-0.03em", marginBottom:10 }}>You haven't built your list yet</h2>
                    <p style={{ fontSize:14, color:c.textSub, lineHeight:1.7, maxWidth:380, margin:"0 auto 28px" }}>
                      Your dashboard will show your application pipeline, school tracker, and savings once you generate your personalized school list. Takes about 2 minutes.
                    </p>
                    <button style={{ ...btnP, fontSize:15, padding:"14px 36px" }} className="hov-btn" onClick={() => goToForm()}>
                      Build my school list →
                    </button>
                    <div style={{ marginTop:20, display:"flex", alignItems:"center", justifyContent:"center", gap:24, flexWrap:"wrap" }}>
                      {[["117", "schools scored"], ["MD + DO", "programs"], ["~2 min", "to complete"]].map(([val, lbl]) => (
                        <div key={lbl} style={{ textAlign:"center" }}>
                          <div style={{ fontSize:15, fontWeight:800, color:c.accent }}>{val}</div>
                          <div style={{ fontSize:11, color:c.textMuted }}>{lbl}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Normal overview content — only shown when results exist ── */}
                {results && (<>
                  <div style={{ ...card, marginBottom:16 }}>
                    <div style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Application Pipeline</div>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {[
                        { label:"Primary Sent",       tip:"AMCAS submitted" },
                        { label:"Secondary Submitted", tip:"Secondary essay sent" },
                        { label:"Interview Invited",   tip:"Invitation received" },
                        { label:"Accepted",            tip:"Acceptance offer" },
                      ].map(({ label, tip }) => {
                        const n = statusCounts[label]||0;
                        return (
                          <div key={label} onClick={() => setDashTab("tracker")} className="hov-card" style={{ flex:1, minWidth:100, padding:"14px 16px", borderRadius:12, background:STATUS_COLORS[label]?.bg||c.bgSub, border:`1px solid ${STATUS_COLORS[label]?.border||c.border}`, textAlign:"center", cursor:"pointer", transition:"all 0.15s" }}>
                            <div style={{ fontSize:24, fontWeight:800, color:n>0?STATUS_COLORS[label]?.text||c.text:c.textMuted }}>{n}</div>
                            <div style={{ fontSize:12, fontWeight:600, color:c.text, marginTop:3 }}>{label}</div>
                            <div style={{ fontSize:10, color:c.textMuted, marginTop:2 }}>{n===0 ? tip : `school${n===1?"":"s"}`}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                {/* Recent activity */}
                <div style={{ ...card, marginBottom:16 }}>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Keep an eye on these</div>
                  {allTracked.filter(s=>s.tracking.status==="Secondary Received").length===0 && allTracked.filter(s=>s.tracking.status==="Not Applied").length===0 ? (
                    <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 0" }}>
                      <span style={{ fontSize:18 }}>✅</span>
                      <div>
                        <div style={{ fontSize:13, fontWeight:600, color:c.text }}>You're all caught up 🎉</div>
                        <div style={{ fontSize:12, color:c.textMuted, marginTop:2 }}>As secondaries come in, mark them here and we'll let you know what needs your attention next.</div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {allTracked.filter(s=>s.tracking.status==="Secondary Received").slice(0,4).map(s => (
                        <div key={s.name} className="hov-row" style={{ display:"flex", alignItems:"center", gap:12, justifyContent:"space-between" }}>
                          <div>
                            <div style={{ fontWeight:600, fontSize:13 }}>{s.name}</div>
                            <div style={{ fontSize:11, color:c.textMuted }}>Secondary received — submit within 2–4 weeks</div>
                          </div>
                          <span style={{ fontSize:11, fontWeight:600, padding:"3px 9px", borderRadius:99, background:STATUS_COLORS["Secondary Received"].bg, color:STATUS_COLORS["Secondary Received"].text, border:`1px solid ${STATUS_COLORS["Secondary Received"].border}`, flexShrink:0 }}>Action needed</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                {/* Story bank progress */}
                <div style={{ ...card }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:15 }}>Story Bank</div>
                      <div style={{ fontSize:11, color:c.textMuted, marginTop:2 }}>Your stories power AI essay personalization</div>
                    </div>
                    <button onClick={() => setDashTab("stories")} style={{ background:"none", border:"none", color:c.accent, cursor:"pointer", fontSize:13, fontFamily:"inherit", fontWeight:600 }}>
                      {filledStories === 0 ? "Start writing →" : filledStories < STORY_QUESTIONS.length ? "Continue →" : "Edit stories →"}
                    </button>
                  </div>
                  <div style={{ height:8, background:c.bgSub, borderRadius:99, overflow:"hidden", marginBottom:10 }}>
                    <div style={{ height:"100%", width:`${(filledStories/STORY_QUESTIONS.length)*100}%`, background:c.accent, borderRadius:99, transition:"width 0.5s ease" }} />
                  </div>
                  <p style={{ fontSize:13, color:c.textSub }}>{filledStories} of {STORY_QUESTIONS.length} stories answered · {filledStories===0?"Add your stories to unlock personalized AI essays":filledStories<4?"Keep going — more stories mean better essays":"Great — your essays will be highly personalized"}</p>
                </div>
              </>)}
              </div>
            )}

            {/* TRACKER TAB */}
            {dashTab==="tracker" && (
              <div className="fu">
                <div style={{ ...card }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                    <div style={{ fontWeight:700, fontSize:15 }}>Application Tracker</div>
                    <p style={{ fontSize:12, color:c.textMuted }}>{allTracked.length} schools · Changes saved automatically</p>
                  </div>
                  {allTracked.length === 0 && (
                    <div style={{ padding:"32px 0", textAlign:"center" }}>
                      <div style={{ fontSize:32, marginBottom:12 }}>📋</div>
                      <p style={{ fontSize:14, fontWeight:600, marginBottom:6 }}>No schools to track yet</p>
                      <p style={{ fontSize:13, color:c.textMuted, marginBottom:20 }}>Build your school list first and your tracker will automatically populate.</p>
                      <button style={{ ...btnP, fontSize:13, padding:"11px 28px" }} className="hov-btn" onClick={() => goToForm()}>Get started free →</button>
                    </div>
                  )}
                  {allTracked.map((school, i) => (
                    <div key={school.name} style={{ paddingBottom:16, marginBottom:16, borderBottom:i<allTracked.length-1?`1px solid ${c.border}`:"none" }}>
                      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, marginBottom:10, flexWrap:"wrap" }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
                            <span style={{ fontWeight:600, fontSize:14 }}>{school.name}</span>
                            <TierPill tier={school.tier||"target"} />
                          </div>
                          <div style={{ fontSize:12, color:c.textMuted }}>{school.state} · Secondary ~${school.fee}</div>
                        </div>
                        <select
                          value={school.tracking.status}
                          onChange={e=>updateStatus(school.name,e.target.value)}
                          style={{ ...inp, width:"auto", fontSize:12, padding:"7px 32px 7px 10px", appearance:"none", backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='${encodeURIComponent(c.textMuted)}' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat:"no-repeat", backgroundPosition:"right 10px center", background:`${STATUS_COLORS[school.tracking.status]?.bg||c.bgSub}`, color:STATUS_COLORS[school.tracking.status]?.text||c.text, border:`1px solid ${STATUS_COLORS[school.tracking.status]?.border||c.border}`, borderRadius:99, cursor:"pointer", fontWeight:600 }}>
                          {APP_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <textarea
                        style={{ ...inp, fontSize:13, resize:"none", height:52, lineHeight:1.5 }}
                        className="inp-f"
                        placeholder="Notes (deadlines, interview dates, contacts...)"
                        value={school.tracking.notes||""}
                        onChange={e=>updateNotes(school.name,e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROFILE TAB */}
            {dashTab==="profile" && (
              <div className="fu">

                {/* Account card */}
                <div style={{ ...card, marginBottom:16 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
                    <div style={{ fontWeight:700, fontSize:15 }}>Account</div>
                    {currentUser && (
                      <button style={{ ...btnG, fontSize:12, padding:"7px 14px", color:"#DC2626", borderColor:"rgba(220,38,38,0.2)", background:"rgba(220,38,38,0.06)" }} className="hov-ghost" onClick={handleLogout}>
                        Log out
                      </button>
                    )}
                  </div>
                  {currentUser ? (
                    <div style={{ display:"flex", alignItems:"center", gap:18 }}>
                      {/* Big avatar */}
                      <div style={{ width:68, height:68, borderRadius:"50%", background:c.accent, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontWeight:800, letterSpacing:"0.02em", flexShrink:0 }}>
                        {currentUser.name ? currentUser.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() : currentUser.email[0].toUpperCase()}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.03em", marginBottom:3 }}>{currentUser.name || "No name set"}</div>
                        <div style={{ fontSize:14, color:c.textSub, marginBottom:8 }}>{currentUser.email}</div>
                        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                          {isPaid ? (
                            <span style={{ fontSize:12, fontWeight:600, padding:"4px 12px", borderRadius:99, background:c.accentBg, color:c.accent, border:`1px solid ${c.accentBorder}` }}>✓ Full Access</span>
                          ) : (
                            <span style={{ fontSize:12, fontWeight:600, padding:"4px 12px", borderRadius:99, background:c.bgSub, color:c.textMuted, border:`1px solid ${c.border}` }}>Free Plan</span>
                          )}
                          {currentUser.createdAt && (
                            <span style={{ fontSize:12, color:c.textMuted }}>Member since {new Date(currentUser.createdAt).toLocaleDateString("en-US",{month:"short",year:"numeric"})}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding:"20px 0", textAlign:"center" }}>
                      <p style={{ fontSize:14, color:c.textSub, marginBottom:16 }}>You're browsing as a guest. Create an account to save your data permanently and access it from any device.</p>
                      <button style={{ ...btnP, fontSize:14, padding:"12px 28px" }} className="hov-btn" onClick={() => setPage("auth")}>Create free account →</button>
                    </div>
                  )}
                  {currentUser && !isPaid && (
                    <div style={{ marginTop:20, padding:"16px 18px", borderRadius:12, background:c.accentBg, border:`1px solid ${c.accentBorder}`, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700, color:c.accent, marginBottom:2 }}>Upgrade to Full Access</div>
                        <div style={{ fontSize:12, color:c.textSub }}>Unlock all schools, unlimited AI essays, and your full dashboard.</div>
                      </div>
                      <button style={{ ...btnP, fontSize:13, padding:"10px 20px", whiteSpace:"nowrap" }} className="hov-btn"
                        onClick={() => { setShowPaywall(true); }}>Get full access — $49</button>
                    </div>
                  )}
                </div>

                {/* Academic profile */}
                <div style={{ ...card, marginBottom:16 }}>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Academic Profile</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                    {[
                      { label:"Application Type",    val:profile.appType },
                      { label:"Cumulative GPA",       val:profile.gpa || "—" },
                      { label:"Science GPA (BCPM)",   val:profile.sgpa || profile.gpa || "—" },
                      { label:"MCAT Score",            val:profile.mcat || "—" },
                      { label:"State of Residency",   val:profile.state || "—" },
                      { label:"Research",             val:profile.research },
                      { label:"Clinical Hours",       val:profile.clinical },
                      { label:"Shadowing",            val:profile.shadowing },
                      { label:"Volunteering",         val:profile.volunteering },
                      { label:"Extracurriculars",     val:profile.extracurriculars },
                    ].map(f => (
                      <div key={f.label} style={{ padding:"14px 16px", background:c.bgSub, borderRadius:12, border:`1px solid ${c.border}` }}>
                        <div style={{ fontSize:11, fontWeight:600, letterSpacing:"0.07em", textTransform:"uppercase", color:c.textMuted, marginBottom:6 }}>{f.label}</div>
                        <div style={{ fontSize:16, fontWeight:700, color:c.text }}>{f.val}</div>
                      </div>
                    ))}
                  </div>
                  <button style={{ ...btnP, marginTop:20, fontSize:14, padding:"12px 24px" }} className="hov-btn" onClick={() => goToForm()}>Update academic profile</button>
                </div>

                {/* Stats */}
                <div style={{ ...card }}>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:12 }}>Application Stats</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
                    {[
                      { label:"Est. Application Cost", val:`$${smartCost.toLocaleString()}` },
                      { label:"Estimated Savings",     val:`$${savings.toLocaleString()}` },
                      { label:"Schools on List",       val:total || "—" },
                    ].map(s => (
                      <div key={s.label} style={{ padding:"14px 16px", background:c.bgSub, borderRadius:12, border:`1px solid ${c.border}`, textAlign:"center" }}>
                        <div style={{ fontSize:22, fontWeight:800, color:c.accent, letterSpacing:"-0.03em" }}>{s.val}</div>
                        <div style={{ fontSize:11, color:c.textMuted, marginTop:3 }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ADVISOR TAB */}
            {dashTab==="advisor" && (() => {
              // Build rich context from user's data
              const schoolContext = results
                ? `SCHOOL LIST:\nReach: ${results.reach.map(s=>s.name).join(", ")||"none"}\nTarget: ${results.target.map(s=>s.name).join(", ")||"none"}\nSafety: ${results.safety.map(s=>s.name).join(", ")||"none"}`
                : "No school list generated yet.";
              const profileContext = profile.gpa
                ? `STUDENT PROFILE:\nName: ${profile.name||"not provided"}\nGPA: ${profile.gpa} | MCAT: ${profile.mcat} | Application type: ${profile.appType}\nResearch: ${profile.research}${profile.researchDetails ? ` (${profile.researchDetails})` : ""} | Clinical: ${profile.clinical} | Volunteering: ${profile.volunteering}${profile.volunteeringDetails ? ` (${profile.volunteeringDetails})` : ""} | Extracurriculars: ${profile.extracurriculars}${profile.extracurricularsDetails ? ` (${profile.extracurricularsDetails})` : ""} | State: ${profile.state}`
                : "No academic profile entered yet.";
              const storyContext = Object.values(storyBank).some(v=>v&&v.trim().length>10)
                ? `STORY BANK (excerpts):\n${STORY_QUESTIONS.filter(q=>storyBank[q.id]&&storyBank[q.id].trim().length>10).map(q=>`${q.label}: ${storyBank[q.id].slice(0,120)}...`).join("\n")}`
                : "";
              const systemPrompt = `You are an expert medical school admissions advisor embedded in Applyst, a tool that helps premed students build smarter application lists. You have full context about this specific student and speak directly to them.

${profileContext}

${schoolContext}

${storyContext||""}

Your role: give honest, specific, actionable advice about their medical school application. Reference their actual stats and schools by name. Be direct — don't sugarcoat, but stay encouraging. Keep answers focused and concise (2-4 paragraphs max). Never give generic advice that could apply to any student. If they ask about a specific school, use your knowledge of that school's culture, mission, and typical admit profile. You can discuss strategy, school selection, secondary essays, interviews, and anything else application-related.`;

              const AdvisorTab = () => {
                const [messages, setMessages] = useState([
                  { role:"assistant", content: profile.gpa
                    ? `Hi${profile.name ? ` ${profile.name.split(" ")[0]}` : ""}! I've reviewed your profile — GPA ${profile.gpa}, MCAT ${profile.mcat}, applying ${profile.appType}. ${results ? `Your list has ${[...results.reach,...results.target,...results.safety].length} schools across all tiers.` : "You haven't built your school list yet."} What do you want to work through?`
                    : `Hi! I'm your Applyst advisor. I can answer any questions about your application strategy, school selection, essays, or anything else premed. What's on your mind?`
                  }
                ]);
                const [input, setInput] = useState("");
                const [loading, setLoading] = useState(false);
                const bottomRef = useRef(null);
                const inputRef = useRef(null);

                useEffect(() => {
                  bottomRef.current?.scrollIntoView({ behavior:"smooth" });
                }, [messages]);

                const SUGGESTED = [
                  "Is my GPA competitive for MD programs?",
                  "How many schools should I apply to?",
                  "Should I apply DO given my stats?",
                  "What makes a strong secondary essay?",
                ];

                const send = async (text) => {
                  const msg = (text || input).trim();
                  if (!msg || loading) return;
                  setInput("");
                  const newMessages = [...messages, { role:"user", content:msg }];
                  setMessages(newMessages);
                  setLoading(true);
                  try {
                    const res = await fetch("https://api.anthropic.com/v1/messages", {
                      method:"POST",
                      headers:{ "Content-Type":"application/json" },
                      body: JSON.stringify({
                        model:"claude-sonnet-4-20250514",
                        max_tokens:1000,
                        system: systemPrompt,
                        messages: newMessages.map(m => ({ role:m.role, content:m.content }))
                      })
                    });
                    const data = await res.json();
                    const reply = data.content?.[0]?.text || "Sorry, I couldn't get a response. Please try again.";
                    setMessages(prev => [...prev, { role:"assistant", content:reply }]);
                  } catch(e) {
                    setMessages(prev => [...prev, { role:"assistant", content:"Connection error — please check your internet and try again." }]);
                  }
                  setLoading(false);
                  setTimeout(() => inputRef.current?.focus(), 100);
                };

                return (
                  <div className="fu" style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 280px)", minHeight:480 }}>

                    {/* Header */}
                    <div style={{ ...card, marginBottom:12, padding:"14px 20px", display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
                      <div style={{ width:36, height:36, borderRadius:10, background:`linear-gradient(135deg, ${c.accent}, #7C3AED)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>✦</div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:14 }}>Applyst Advisor</div>
                        <div style={{ fontSize:12, color:c.textMuted }}>Knows your profile, your list, and your stories</div>
                      </div>
                      <div style={{ marginLeft:"auto", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:99, background:c.accentBg, color:c.accent, border:`1px solid ${c.accentBorder}` }}>AI</div>
                    </div>

                    {/* Message thread */}
                    <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column", gap:12, padding:"4px 2px", marginBottom:12 }}>
                      {messages.map((m, i) => (
                        <div key={i} style={{ display:"flex", justifyContent:m.role==="user"?"flex-end":"flex-start" }}>
                          {m.role==="assistant" && (
                            <div style={{ width:28, height:28, borderRadius:8, background:`linear-gradient(135deg, ${c.accent}, #7C3AED)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0, marginRight:8, marginTop:2 }}>✦</div>
                          )}
                          <div style={{
                            maxWidth:"75%", padding:"11px 15px", borderRadius: m.role==="user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                            background: m.role==="user" ? c.accent : c.bgCard,
                            color: m.role==="user" ? "#fff" : c.text,
                            border: m.role==="user" ? "none" : `1px solid ${c.border}`,
                            fontSize:14, lineHeight:1.65, whiteSpace:"pre-wrap"
                          }}>
                            {m.content}
                          </div>
                        </div>
                      ))}
                      {loading && (
                        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                          <div style={{ width:28, height:28, borderRadius:8, background:`linear-gradient(135deg, ${c.accent}, #7C3AED)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>✦</div>
                          <div style={{ padding:"11px 16px", borderRadius:"14px 14px 14px 4px", background:c.bgCard, border:`1px solid ${c.border}`, display:"flex", gap:5, alignItems:"center" }}>
                            {[0,1,2].map(i => (
                              <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:c.accent, opacity:0.7, animation:`bounce 1s ease-in-out ${i*0.15}s infinite` }} />
                            ))}
                          </div>
                        </div>
                      )}
                      <div ref={bottomRef} />
                    </div>

                    {/* Suggested questions — only on first message */}
                    {messages.length === 1 && (
                      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12, flexShrink:0 }}>
                        {SUGGESTED.map(q => (
                          <button key={q} onClick={() => send(q)}
                            style={{ fontSize:12, fontWeight:500, padding:"7px 13px", borderRadius:99, background:c.bgSub, border:`1px solid ${c.border}`, color:c.textSub, cursor:"pointer", fontFamily:"inherit", transition:"all 0.15s" }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = c.accent; e.currentTarget.style.color = c.accent; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.color = c.textSub; }}>
                            {q}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Input row */}
                    <div style={{ display:"flex", gap:10, flexShrink:0 }}>
                      <input ref={inputRef}
                        style={{ ...inp, flex:1, fontSize:14, padding:"12px 16px" }}
                        className="inp-f"
                        placeholder="Ask anything about your application..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key==="Enter" && !e.shiftKey && send()}
                      />
                      <button onClick={() => send()}
                        disabled={!input.trim() || loading}
                        style={{ ...btnP, padding:"12px 20px", fontSize:14, opacity:(!input.trim()||loading)?0.5:1, transition:"opacity 0.15s", flexShrink:0 }}
                        className="hov-btn">
                        {loading ? "..." : "Send"}
                      </button>
                    </div>

                    <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }`}</style>
                  </div>
                );
              };
              return <AdvisorTab />;
            })()}

            {/* INTERVIEW PREP TAB */}
            {dashTab==="interview" && (() => {
              const INTERVIEW_FORMATS = {
                "Harvard Medical School":"Traditional MMI (10 stations, 8 min each)",
                "Johns Hopkins School of Medicine":"Traditional panel (2–3 interviewers)",
                "Stanford University School of Medicine":"Traditional MMI hybrid",
                "University of California, San Francisco":"MMI (8 stations)",
                "Yale School of Medicine":"Traditional (2 separate interviews)",
                "Perelman School of Medicine at the University of Pennsylvania":"Traditional + group exercise",
                "Columbia University Vagelos College":"Traditional (2 interviewers)",
                "Washington University in St. Louis":"Traditional (faculty + student)",
                "Duke University School of Medicine":"Traditional (3 interviews)",
                "Mayo Clinic Alix School of Medicine":"Traditional (3–4 interviews)",
                "Northwestern University Feinberg":"MMI (8 stations)",
                "University of Chicago Pritzker":"Traditional (2 interviews)",
                "Vanderbilt University School of Medicine":"Traditional (2 interviewers)",
                "Icahn School of Medicine at Mount Sinai":"MMI (10 stations)",
                "NYU Grossman School of Medicine":"Traditional (2 interviews)",
                "Weill Cornell Medicine":"Traditional (2–3 interviews)",
                "Tufts University School of Medicine":"MMI (8 stations)",
                "Boston University Chobanian & Avedisian":"Traditional (2 interviews)",
                "Georgetown University School of Medicine":"Traditional (2 interviews)",
                "Tulane University School of Medicine":"Traditional (2 interviews)",
                "University of Michigan Medical School":"Traditional (2 interviews)",
                "University of California, Los Angeles":"MMI (8 stations)",
                "University of California, San Diego":"Traditional (2 interviews)",
                "University of California, Davis":"MMI",
                "University of California, Irvine":"MMI",
                "University of Pittsburgh School of Medicine":"Traditional (2–3 interviews)",
                "Emory University School of Medicine":"Traditional (2 interviews)",
                "University of Virginia School of Medicine":"Traditional (2 interviews)",
              };

              const QUESTION_BANK = [
                { cat:"Motivation & Identity", icon:"🩺", qs:[
                  { q:"Why do you want to become a physician?", tip:"Avoid clichés. Ground your answer in a specific moment or patient encounter — not a childhood inspiration story." },
                  { q:"Why do you want to come to this specific school?", tip:"Reference the school's specific mission, curriculum, or patient population. Never give a generic answer about 'research opportunities.'" },
                  { q:"Tell me about yourself.", tip:"This is not a CV recitation. Tell a 90-second story arc: who you were → defining experience → who you're becoming." },
                  { q:"What would you do if you didn't get into medical school?", tip:"Be honest and specific. Show that medicine is a calling, not your only option. Panic answers fail here." },
                  { q:"Describe a non-clinical experience that prepared you for medicine.", tip:"Think about leadership, ambiguity, or teamwork under pressure. The lesson matters more than the story." },
                ]},
                { cat:"Ethical & Situational", icon:"⚖️", qs:[
                  { q:"A patient refuses a blood transfusion due to religious beliefs and will die without it. What do you do?", tip:"Don't just say 'respect autonomy.' Walk through: confirm capacity, involve ethics committee, explore alternatives, document. Show you understand the tension." },
                  { q:"You witness a colleague cheating on an exam. What do you do?", tip:"Avoid both extremes (immediate reporting vs. ignoring). Show you'd address it directly first, understand due process, and value integrity." },
                  { q:"A terminally ill patient asks you to help end their life. How do you respond?", tip:"Acknowledge the emotional weight first. Discuss palliative care, your jurisdiction's laws, and your personal values without being dismissive." },
                  { q:"You make a medication error that harms a patient. What do you do?", tip:"Immediate disclosure, patient safety first, then reporting. Emphasize transparency over self-protection. Interviewers want honesty here." },
                  { q:"Should healthcare be a right or a privilege?", tip:"This is a test of how you think under pressure, not a political litmus test. Acknowledge both perspectives, then share your view with nuance." },
                ]},
                { cat:"MMI Scenarios", icon:"🔄", qs:[
                  { q:"You are a doctor and a parent demands antibiotics for their child's viral cold. How do you handle this?", tip:"Show empathy first, then education. Validate their concern, explain why antibiotics won't help (and could harm), offer alternatives. Don't be condescending." },
                  { q:"You walk into a store and see your friend shoplifting. What do you do?", tip:"MMI tests moral reasoning, not 'correct' answers. Walk through your thinking step by step. Consider relationship, consequences, and your values." },
                  { q:"You are asked to translate for a non-English speaking patient whose family is present. The family asks you not to tell the patient their diagnosis. What do you do?", tip:"Cultural humility + patient autonomy in tension. Acknowledge the family's love, explain your duty to the patient, seek a solution that respects both." },
                  { q:"Rate your ability to handle stress on a scale of 1–10 and explain.", tip:"Don't say 10 — it signals lack of self-awareness. Give a real number (7–8), then show specific coping strategies you've developed." },
                ]},
                { cat:"Behavioral (STAR Format)", icon:"⭐", qs:[
                  { q:"Tell me about a time you failed at something important.", tip:"The failure matters less than what you did next. Show genuine reflection, a specific lesson, and evidence you applied it. Avoid trivial failures." },
                  { q:"Describe a time you disagreed with a supervisor or authority figure.", tip:"Show you can push back professionally. Did you listen first? Did you pick your battles? Did you follow through even if overruled?" },
                  { q:"Tell me about a time you had to work with someone very different from yourself.", tip:"Avoid making the other person the problem. Focus on what you learned about communication, perspective, or your own assumptions." },
                  { q:"Describe your most meaningful clinical experience.", tip:"Specific patient, specific moment. What did you observe? What did you feel? What did it teach you about the role of a physician?" },
                  { q:"Tell me about a time you had to deliver bad news.", tip:"Structure: setting, how you prepared, how you delivered it, how the person responded, what you'd do differently." },
                ]},
              ];

              const interviewSchools = results
                ? [...results.reach,...results.target,...results.safety]
                    .filter(s => tracker[s.name]?.status === "Interview Invited" || tracker[s.name]?.status === "Interview Scheduled")
                : [];

              const InterviewTab = () => {
                const [subTab, setSubTab] = useState("bank");
                const [openQ, setOpenQ] = useState(null);
                const [mockQ, setMockQ] = useState(null);
                const [mockAnswer, setMockAnswer] = useState("");
                const [mockFeedback, setMockFeedback] = useState("");
                const [mockLoading, setMockLoading] = useState(false);
                const [mockDone, setMockDone] = useState(false);

                const allQs = QUESTION_BANK.flatMap(cat => cat.qs.map(q => ({ ...q, cat:cat.cat })));

                const pickRandom = () => {
                  const q = allQs[Math.floor(Math.random() * allQs.length)];
                  setMockQ(q);
                  setMockAnswer("");
                  setMockFeedback("");
                  setMockDone(false);
                };

                const submitMock = async () => {
                  if (!mockAnswer.trim() || mockLoading) return;
                  setMockLoading(true);
                  const profileCtx = profile.gpa ? `Student: GPA ${profile.gpa}, MCAT ${profile.mcat}, ${profile.appType} applicant, ${profile.research} research${profile.researchDetails ? ` (${profile.researchDetails})` : ""}, ${profile.clinical} clinical hours, ${profile.volunteering} volunteering${profile.volunteeringDetails ? ` (${profile.volunteeringDetails})` : ""}, ${profile.extracurriculars} extracurriculars${profile.extracurricularsDetails ? ` (${profile.extracurricularsDetails})` : ""}.` : "";
                  try {
                    const res = await fetch("https://api.anthropic.com/v1/messages", {
                      method:"POST", headers:{ "Content-Type":"application/json" },
                      body: JSON.stringify({
                        model:"claude-sonnet-4-20250514", max_tokens:800,
                        system:`You are an expert medical school interview coach. Give honest, specific, actionable feedback on interview answers. ${profileCtx} Format your response in three short sections: ✓ What worked (1–2 things done well), △ Improve (1–2 specific things to sharpen), and 💡 Stronger approach (1–3 sentence reframe or opening they could use). Be direct and encouraging. No fluff.`,
                        messages:[{ role:"user", content:`Interview question: "${mockQ.q}"\n\nMy answer:\n${mockAnswer}` }]
                      })
                    });
                    const data = await res.json();
                    setMockFeedback(data.content?.[0]?.text || "Could not generate feedback. Please try again.");
                    setMockDone(true);
                  } catch(e) {
                    setMockFeedback("Connection error — please try again.");
                    setMockDone(true);
                  }
                  setMockLoading(false);
                };

                const subBtn = (id, label) => (
                  <button onClick={() => setSubTab(id)} style={{ padding:"8px 18px", fontSize:13, fontWeight:600, fontFamily:"inherit", cursor:"pointer", border:`1px solid ${subTab===id?c.accent:c.border}`, borderRadius:99, background:subTab===id?c.accentBg:"none", color:subTab===id?c.accent:c.textMuted, transition:"all 0.15s" }}>
                    {label}
                  </button>
                );

                return (
                  <div className="fu">

                    {/* Sub-tab pills */}
                    <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
                      {subBtn("bank","Question Bank")}
                      {subBtn("mock","Mock Interview")}
                      {subBtn("schools","My Interview Schools")}
                    </div>

                    {/* ── QUESTION BANK ── */}
                    {subTab==="bank" && (
                      <div>
                        <p style={{ fontSize:13, color:c.textMuted, marginBottom:16, lineHeight:1.6 }}>
                          {allQs.length} questions across 4 categories. Click any question to see coaching tips.
                        </p>
                        {QUESTION_BANK.map((cat, ci) => (
                          <div key={ci} style={{ ...card, marginBottom:12 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                              <span style={{ fontSize:20 }}>{cat.icon}</span>
                              <span style={{ fontWeight:700, fontSize:15 }}>{cat.cat}</span>
                              <span style={{ marginLeft:"auto", fontSize:12, color:c.textMuted }}>{cat.qs.length} questions</span>
                            </div>
                            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                              {cat.qs.map((item, qi) => {
                                const key = `${ci}-${qi}`;
                                const isOpen = openQ === key;
                                return (
                                  <div key={qi} style={{ borderRadius:10, border:`1px solid ${isOpen?c.accentBorder:c.border}`, overflow:"hidden", transition:"border-color 0.15s" }}>
                                    <button onClick={() => setOpenQ(isOpen ? null : key)}
                                      style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 14px", background:isOpen?c.accentBg:"none", border:"none", cursor:"pointer", fontFamily:"inherit", textAlign:"left", gap:12 }}>
                                      <span style={{ fontSize:13, fontWeight:600, color:isOpen?c.accent:c.text, lineHeight:1.4 }}>{item.q}</span>
                                      <span style={{ fontSize:11, color:c.textMuted, flexShrink:0 }}>{isOpen?"▲":"▼"}</span>
                                    </button>
                                    {isOpen && (
                                      <div style={{ padding:"0 14px 14px", borderTop:`1px solid ${c.accentBorder}` }}>
                                        <div style={{ display:"flex", gap:8, alignItems:"flex-start", marginTop:12 }}>
                                          <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>💡</span>
                                          <p style={{ fontSize:13, color:c.textSub, lineHeight:1.7, margin:0 }}>{item.tip}</p>
                                        </div>
                                        <button onClick={() => { setSubTab("mock"); setMockQ(item); setMockAnswer(""); setMockFeedback(""); setMockDone(false); }}
                                          style={{ marginTop:12, fontSize:12, fontWeight:600, padding:"7px 14px", borderRadius:99, background:c.accentBg, border:`1px solid ${c.accentBorder}`, color:c.accent, cursor:"pointer", fontFamily:"inherit" }}>
                                          Practice this question →
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ── MOCK INTERVIEW ── */}
                    {subTab==="mock" && (
                      <div>
                        <div style={{ ...card, marginBottom:16 }}>
                          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:12 }}>
                            <div>
                              <div style={{ fontWeight:700, fontSize:15, marginBottom:3 }}>Mock Interview</div>
                              <div style={{ fontSize:13, color:c.textMuted }}>Answer out loud or in writing — then get AI coaching feedback.</div>
                            </div>
                            <button onClick={pickRandom} style={{ ...btnG, fontSize:13, padding:"9px 16px" }} className="hov-ghost">
                              {mockQ ? "New question ↺" : "Pick a question"}
                            </button>
                          </div>

                          {!mockQ && (
                            <div style={{ padding:"32px 0", textAlign:"center" }}>
                              <div style={{ fontSize:36, marginBottom:12 }}>🎤</div>
                              <p style={{ fontSize:14, color:c.textSub, marginBottom:20 }}>Pick a random question to start, or go to the Question Bank and click "Practice this question →" on any one you want to work on.</p>
                              <button onClick={pickRandom} style={{ ...btnP, fontSize:14, padding:"12px 28px" }} className="hov-btn">Pick random question</button>
                            </div>
                          )}

                          {mockQ && (
                            <div>
                              {/* Question display */}
                              <div style={{ padding:"18px 20px", borderRadius:12, background:c.accentBg, border:`1px solid ${c.accentBorder}`, marginBottom:16 }}>
                                <div style={{ fontSize:11, fontWeight:700, color:c.accent, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:8 }}>{mockQ.cat || "Interview Question"}</div>
                                <div style={{ fontSize:16, fontWeight:700, color:c.text, lineHeight:1.5 }}>{mockQ.q}</div>
                              </div>

                              {/* Tip */}
                              <div style={{ display:"flex", gap:8, marginBottom:16, padding:"12px 14px", borderRadius:10, background:c.bgSub, border:`1px solid ${c.border}` }}>
                                <span style={{ fontSize:15, flexShrink:0 }}>💡</span>
                                <p style={{ fontSize:12, color:c.textSub, lineHeight:1.6, margin:0 }}>{mockQ.tip}</p>
                              </div>

                              {/* Answer input */}
                              {!mockDone && (
                                <>
                                  <label style={{ fontSize:11, fontWeight:700, letterSpacing:"0.07em", textTransform:"uppercase", color:c.textMuted, display:"block", marginBottom:8 }}>Your Answer</label>
                                  <textarea
                                    style={{ ...inp, resize:"vertical", minHeight:140, fontSize:14, lineHeight:1.65, marginBottom:12 }}
                                    className="inp-f"
                                    placeholder="Write your answer as you'd deliver it in an interview. Aim for 2–3 minutes spoken (roughly 300–450 words)."
                                    value={mockAnswer}
                                    onChange={e => setMockAnswer(e.target.value)}
                                  />
                                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
                                    <span style={{ fontSize:12, color:c.textMuted }}>{mockAnswer.trim().split(/\s+/).filter(Boolean).length} words · aim for 250–400</span>
                                    <button onClick={submitMock} disabled={!mockAnswer.trim()||mockLoading}
                                      style={{ ...btnP, fontSize:14, padding:"11px 28px", opacity:(!mockAnswer.trim()||mockLoading)?0.5:1 }}
                                      className="hov-btn">
                                      {mockLoading ? "Getting feedback..." : "Get feedback →"}
                                    </button>
                                  </div>
                                </>
                              )}

                              {/* Feedback */}
                              {mockDone && mockFeedback && (
                                <div>
                                  <div style={{ padding:"20px", borderRadius:12, background:c.bgCard, border:`1px solid ${c.border}`, marginBottom:14 }}>
                                    <div style={{ fontSize:12, fontWeight:700, color:c.accent, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:12 }}>Coach Feedback</div>
                                    <div style={{ fontSize:14, color:c.text, lineHeight:1.75, whiteSpace:"pre-wrap" }}>{mockFeedback}</div>
                                  </div>
                                  <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                                    <button onClick={() => { setMockAnswer(""); setMockFeedback(""); setMockDone(false); }}
                                      style={{ ...btnG, fontSize:13, padding:"10px 20px" }} className="hov-ghost">Try again ↺</button>
                                    <button onClick={pickRandom}
                                      style={{ ...btnP, fontSize:13, padding:"10px 20px" }} className="hov-btn">Next question →</button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ── MY INTERVIEW SCHOOLS ── */}
                    {subTab==="schools" && (
                      <div>
                        {interviewSchools.length === 0 ? (
                          <div style={{ ...card, padding:"48px 32px", textAlign:"center" }}>
                            <div style={{ fontSize:36, marginBottom:12 }}>📬</div>
                            <div style={{ fontWeight:700, fontSize:16, marginBottom:8 }}>No interview invites yet</div>
                            <p style={{ fontSize:14, color:c.textMuted, maxWidth:380, margin:"0 auto 20px", lineHeight:1.7 }}>
                              When you mark a school as "Interview Invited" or "Interview Scheduled" in your tracker, it will appear here with its interview format and prep tips.
                            </p>
                            <button style={{ ...btnG, fontSize:13, padding:"10px 20px" }} className="hov-ghost"
                              onClick={() => setDashTab("tracker")}>Go to tracker →</button>
                          </div>
                        ) : (
                          <div>
                            <p style={{ fontSize:13, color:c.textMuted, marginBottom:16 }}>
                              {interviewSchools.length} school{interviewSchools.length>1?"s":""} with interview invites. Start prepping.
                            </p>
                            {interviewSchools.map((school, i) => {
                              const format = INTERVIEW_FORMATS[school.name];
                              const status = tracker[school.name]?.status;
                              const isMMI = format?.toLowerCase().includes("mmi");
                              return (
                                <div key={i} style={{ ...card, marginBottom:12 }}>
                                  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
                                    <div style={{ flex:1, minWidth:0 }}>
                                      <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>{school.name}</div>
                                      <div style={{ fontSize:12, color:c.textMuted, marginBottom:10 }}>{school.state} · {school.type || school.tier}</div>
                                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                                        <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background:STATUS_COLORS[status]?.bg||c.bgSub, color:STATUS_COLORS[status]?.text||c.textMuted, border:`1px solid ${STATUS_COLORS[status]?.border||c.border}` }}>
                                          {status}
                                        </span>
                                        {format && (
                                          <span style={{ fontSize:12, fontWeight:600, padding:"3px 10px", borderRadius:99, background:isMMI?"rgba(124,58,237,0.08)":c.accentBg, color:isMMI?"#7C3AED":c.accent, border:`1px solid ${isMMI?"rgba(124,58,237,0.2)":c.accentBorder}` }}>
                                            {isMMI ? "MMI Format" : "Traditional"}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  {format && (
                                    <div style={{ marginTop:14, padding:"12px 14px", borderRadius:10, background:c.bgSub, border:`1px solid ${c.border}`, fontSize:13, color:c.textSub }}>
                                      <span style={{ fontWeight:600, color:c.text }}>Format: </span>{format}
                                    </div>
                                  )}
                                  {!format && (
                                    <div style={{ marginTop:14, padding:"12px 14px", borderRadius:10, background:c.bgSub, border:`1px solid ${c.border}`, fontSize:13, color:c.textMuted }}>
                                      Format not yet in our database — check the school's website or Student Doctor Network for current interview details.
                                    </div>
                                  )}
                                  <div style={{ marginTop:12, display:"flex", gap:8 }}>
                                    <button onClick={() => { setSubTab("mock"); setMockQ(null); }}
                                      style={{ fontSize:12, fontWeight:600, padding:"7px 14px", borderRadius:99, background:c.accentBg, border:`1px solid ${c.accentBorder}`, color:c.accent, cursor:"pointer", fontFamily:"inherit" }}>
                                      {isMMI ? "Practice MMI scenarios →" : "Practice traditional questions →"}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              };
              return <InterviewTab />;
            })()}

            {/* STORIES TAB */}
            {dashTab==="stories" && (
              <div className="fu">
                <div style={{ ...card }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
                    <div style={{ fontWeight:700, fontSize:15 }}>Your Story Bank</div>
                    <span style={{ fontSize:12, color:c.textMuted }}>{filledStories}/{STORY_QUESTIONS.length} answered · Auto-saved</span>
                  </div>
                  <p style={{ fontSize:13, color:c.textMuted, marginBottom:16, lineHeight:1.6 }}>These answers fuel the AI essay writer. The more specific your stories, the better your essays.</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {STORY_QUESTIONS.map(q => {
                      const filled = storyBank[q.id]&&storyBank[q.id].trim().length>20;
                      return (
                        <div key={q.id} style={{ border:`1px solid ${filled?c.accentBorder:c.border}`, borderRadius:12, padding:"16px" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                            <div style={{ width:20, height:20, borderRadius:"50%", background:filled?c.accent:c.border, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                              {filled ? <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                      : <span style={{ width:6, height:6, borderRadius:"50%", background:c.textMuted, display:"block" }} />}
                            </div>
                            <span style={{ fontSize:13, fontWeight:600, color:filled?c.accent:c.text }}>{q.label}</span>
                          </div>
                          <p style={{ fontSize:12, color:c.textSub, fontStyle:"italic", marginBottom:10, lineHeight:1.5 }}>{q.prompt}</p>
                          <StoryTextarea
                            id={q.id}
                            initialValue={storyBank[q.id]||""}
                            onCommit={(id, val) => setStoryBank(prev => ({ ...prev, [id]: val }))}
                            placeholder="Write freely and specifically — the more detail the better..."
                            inputStyle={inp}
                            className="inp-f"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
            </main>
          </div>
        </div>
      );
    };
    return <DashboardPage />;
  }

  
  // ─── ABOUT PAGE ─────────────────────────────────────────────────────────────
  if (page === "about") return (
    <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh" }}>
      <style>{globalCss}</style>
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:"rgba(248,247,244,0.94)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
        <Logo />
        <button style={{ ...btnG, padding:"9px 18px", fontSize:13 }} className="hov-ghost" onClick={() => setPage("home")}>← Back to home</button>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth:720, margin:"0 auto", padding:"80px 32px 48px", textAlign:"center" }}>
        <div style={{ display:"inline-block", fontSize:11, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", color:c.accent, background:c.accentBg, border:`1px solid ${c.accentBorder}`, borderRadius:99, padding:"4px 12px", marginBottom:20 }}>About Applyst</div>
        <h1 style={{ fontSize:"clamp(32px,5vw,52px)", fontWeight:900, letterSpacing:"-0.045em", lineHeight:1.08, marginBottom:18 }}>
          Built by a student who lived this problem.
        </h1>
        <p style={{ fontSize:17, color:c.textSub, lineHeight:1.75, maxWidth:560, margin:"0 auto" }}>
          Applyst started with a spreadsheet, a lot of anxiety, and a question: why is there no tool that actually tells you where you stand?
        </p>
      </div>

      {/* Story */}
      <div style={{ maxWidth:720, margin:"0 auto", padding:"0 32px 64px" }}>
        <div style={{ ...card, padding:"36px 40px", marginBottom:24 }}>
          <h2 style={{ fontSize:22, fontWeight:800, letterSpacing:"-0.03em", marginBottom:16 }}>The problem we kept running into</h2>
          <p style={{ fontSize:15, color:c.textSub, lineHeight:1.8, marginBottom:14 }}>
            The standard advice for medical school applicants is "apply broadly" — which in practice means applying to 25–30 schools out of fear, spending $2,500–$3,500 in fees, and hoping something sticks. The tools available (MSAR, Reddit spreadsheets, advisor vibes) give you raw data but no way to translate your specific profile into a realistic, personalized list.
          </p>
          <p style={{ fontSize:15, color:c.textSub, lineHeight:1.8, marginBottom:14 }}>
            We built Applyst to change that. Not just a database — a scoring engine. One that accounts for your GPA, MCAT, state, research, mission alignment, application timing, and a dozen other factors that actually move the needle at admissions committees.
          </p>
          <p style={{ fontSize:15, color:c.textSub, lineHeight:1.8 }}>
            The goal has always been simple: give every premed student the same data-driven clarity that used to only come from expensive consultants — or from knowing the right people.
          </p>
        </div>

        {/* Founder card */}
        <div style={{ ...card, padding:"28px 32px", marginBottom:24, display:"flex", gap:24, alignItems:"flex-start" }}>
          <div style={{ width:56, height:56, borderRadius:"50%", background:c.accent, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>VA</div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:c.text, marginBottom:4 }}>Valentin Aleynk</div>
            <div style={{ fontSize:13, color:c.textMuted, marginBottom:10 }}>Founder · Rutgers Business School, Class of 2027</div>
            <p style={{ fontSize:14, color:c.textSub, lineHeight:1.7, margin:0 }}>
              Marketing and analytics student at Rutgers Business School. Built Applyst as a response to watching pre-med friends overspend, over-apply, and under-prepare — and believing data could fix all three.
            </p>
          </div>
        </div>

        {/* Values */}
        <h2 style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.03em", marginBottom:16 }}>What we believe</h2>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:40 }}>
          {[
            { emoji:"🎯", title:"Precision over volume", body:"Applying to 30 schools isn't a strategy. We help students apply to fewer, better-fit programs — and do it with confidence." },
            { emoji:"💬", title:"Honesty over optimism", body:"We tell you the truth about your odds. A realistic list is a kindness — false hope that leads to a wasted application cycle is not." },
            { emoji:"🔓", title:"Access for everyone", body:"Great admissions strategy shouldn't cost $5,000. We built a $49 tool that does what a consultant does for a fraction of the price." },
            { emoji:"📊", title:"Data, not vibes", body:"Every recommendation comes from published admissions data and a transparent algorithm — not gut feel or reputation rankings." },
          ].map(({ emoji, title, body }) => (
            <div key={title} style={{ ...card, padding:"20px 22px" }}>
              <div style={{ fontSize:24, marginBottom:10 }}>{emoji}</div>
              <div style={{ fontSize:14, fontWeight:700, color:c.text, marginBottom:6 }}>{title}</div>
              <div style={{ fontSize:13, color:c.textSub, lineHeight:1.65 }}>{body}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ textAlign:"center", padding:"40px 32px", borderRadius:16, background:c.accentBg, border:`1px solid ${c.accentBorder}` }}>
          <h3 style={{ fontSize:22, fontWeight:800, letterSpacing:"-0.03em", marginBottom:10 }}>Have questions? Want to partner?</h3>
          <p style={{ fontSize:14, color:c.textSub, marginBottom:20 }}>We're actively looking for pre-health advisors, premed orgs, and beta testers to help us improve.</p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <button style={{ ...btnP, fontSize:15, padding:"13px 32px" }} className="hov-btn" onClick={() => setPage("form")}>Get started free →</button>
            <a href="mailto:val@apexmms.co" style={{ ...btnG, fontSize:15, padding:"13px 32px", textDecoration:"none", display:"inline-flex", alignItems:"center" }} className="hov-ghost">Contact us</a>
          </div>
        </div>
      </div>

      <footer style={{ borderTop:`1px solid ${c.border}`, padding:"24px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:22, height:22, borderRadius:6, background:c.accent, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="9" height="9" viewBox="0 0 13 13" fill="none"><path d="M2 6.5h9M7 2l4.5 4.5L7 11" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <span style={{ fontWeight:700, fontSize:13, letterSpacing:"-0.02em" }}>Applyst</span>
        </div>
        <span style={{ fontSize:12, color:c.textMuted }}>© 2025 Applyst. Built for premed students.</span>
        <div style={{ display:"flex", gap:16 }}>{[{l:"Privacy",p:"privacy"},{l:"Terms",p:"terms"},{l:"Home",p:"home"}].map(({l,p})=><span key={l} onClick={()=>setPage(p)} style={{ fontSize:12, color:c.textMuted, cursor:"pointer" }}>{l}</span>)}</div>
      </footer>
    </div>
  );

  // ─── HOW IT WORKS PAGE ────────────────────────────────────────────────────
  if (page === "howworks") return (
    <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh" }}>
      <style>{globalCss}</style>
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:"rgba(248,247,244,0.94)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
        <Logo />
        <button style={{ ...btnG, padding:"9px 18px", fontSize:13 }} className="hov-ghost" onClick={() => setPage("home")}>← Back to home</button>
      </nav>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"80px 32px 80px" }}>
        <div style={{ textAlign:"center", marginBottom:56 }}>
          <div style={{ display:"inline-block", fontSize:11, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", color:c.accent, background:c.accentBg, border:`1px solid ${c.accentBorder}`, borderRadius:99, padding:"4px 12px", marginBottom:18 }}>Transparency</div>
          <h1 style={{ fontSize:"clamp(30px,5vw,48px)", fontWeight:900, letterSpacing:"-0.045em", lineHeight:1.08, marginBottom:16 }}>How the algorithm works</h1>
          <p style={{ fontSize:17, color:c.textSub, lineHeight:1.75, maxWidth:520, margin:"0 auto" }}>
            Every placement on your list comes from a real scoring calculation. Here's exactly what goes into it — no black box.
          </p>
        </div>

        {/* Overview */}
        <div style={{ ...card, padding:"28px 32px", marginBottom:16, borderLeft:`4px solid ${c.accent}` }}>
          <h2 style={{ fontSize:17, fontWeight:800, marginBottom:10 }}>The core idea</h2>
          <p style={{ fontSize:14, color:c.textSub, lineHeight:1.8, margin:0 }}>
            Each of the 115+ schools in our database is scored independently against your profile. The same inputs — your GPA, MCAT, state, experience — produce different scores at different schools depending on that school's published averages, mission, selectivity, and residency preferences. A 3.7 / 512 profile is a strong target at some schools and a reach at others. We model that difference explicitly.
          </p>
        </div>

        {/* 10 layers */}
        <h2 style={{ fontSize:20, fontWeight:800, letterSpacing:"-0.03em", margin:"36px 0 16px" }}>The 10 scoring layers</h2>
        {[
          { n:"1", color:"#DC2626", title:"Hard cutoff screening", detail:"Before any scoring begins, we check whether your stats fall below a school's published or estimated floor for GPA and MCAT. Schools with hard pre-screens remove applications that don't meet minimums before holistic review. If you're below their floor, the school is removed entirely — not ranked low, removed. This keeps your list honest." },
          { n:"2", color:"#4A6CF7", title:"Percentile positioning", detail:"We place your GPA and MCAT within each school's 10th–90th percentile band using published admissions data. Being at the 75th percentile is worth more at some schools than others depending on their weighting of academic stats vs. holistic factors. This layer produces the foundational score." },
          { n:"3", color:"#4A6CF7", title:"Holistic factors", detail:"Research experience, clinical hours, shadowing, volunteering, and extracurriculars each contribute to your score. The weight of each factor varies by school — research schools like Mayo and Hopkins weight research heavily, while community and primary care schools emphasize service and clinical time." },
          { n:"4", color:"#4A6CF7", title:"Splitter detection", detail:"A 'splitter' is an applicant with a meaningful imbalance between GPA and MCAT. High MCAT / lower GPA profiles fare better at research-heavy schools that value test performance. High GPA / lower MCAT profiles often perform better at mission-driven programs. We detect and adjust for this automatically." },
          { n:"5", color:"#D97706", title:"Residency modifier", detail:"State-funded medical schools are legally or institutionally required to prioritize in-state applicants. The effect is substantial — some schools accept 70–80% in-state students. We apply a ±30 point modifier for exclusive in-state schools, ±18 for strong preferences, and smaller adjustments for mild preferences. Out-of-state applicants at these schools see their tier adjusted accordingly." },
          { n:"6", color:"#D97706", title:"Selectivity penalty", detail:"Top-ranked programs have 3–5% acceptance rates even for qualified applicants. High selectivity is a real risk factor independent of fit. We apply a 0–22 point penalty based on each school's acceptance rate to ensure highly selective schools appear as reaches unless your profile is genuinely exceptional." },
          { n:"7", color:"#27AE60", title:"Application timing", detail:"AMCAS uses rolling admissions — schools review and offer interviews as applications arrive, not all at once. Early June submissions get the most seats available. Each month later, seat availability decreases. We apply a timing modifier from +18 points (early June) to −22 points (October+). This is one of the most impactful factors applicants underestimate." },
          { n:"8", color:"#27AE60", title:"CARS subscore sensitivity", detail:"Twelve research-intensive programs in our database have documented sensitivity to CARS scores below 127–129. If your CARS falls below their threshold, we apply a targeted penalty specific to each school. This does not affect your score at schools without documented CARS sensitivity." },
          { n:"9", color:"#7C3AED", title:"Mission alignment", detail:"Every school's mission statement is categorized — research, primary care, underserved, rural, global health, or balanced. We match your stated specialty interest against each school's primary mission. Strong alignment adds points; mismatch removes them. Schools like Dartmouth (rural/global) and Georgetown (underserved) reward applicants whose goals genuinely reflect their program's purpose." },
          { n:"10", color:"#7C3AED", title:"GPA trend + background context", detail:"An upward GPA trajectory is a meaningful signal — especially at community-focused and mission-driven schools that actively recruit students who've shown resilience and growth. We add 12 points at mission-aligned schools for applicants with documented upward trends. For URiM and first-generation students, we apply adjusted tier thresholds based on documented institutional priorities at programs with equity-focused admissions." },
        ].map(({ n, color, title, detail }) => (
          <div key={n} style={{ ...card, padding:"22px 24px", marginBottom:10, display:"flex", gap:16, alignItems:"flex-start" }}>
            <div style={{ width:34, height:34, borderRadius:8, background:color + "18", border:`1px solid ${color}44`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:13, fontWeight:800, color }}>
              {n}
            </div>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:c.text, marginBottom:6 }}>Layer {n} — {title}</div>
              <div style={{ fontSize:13, color:c.textSub, lineHeight:1.75 }}>{detail}</div>
            </div>
          </div>
        ))}

        {/* Tier thresholds */}
        <div style={{ ...card, padding:"28px 32px", marginTop:32, marginBottom:32, background:c.accentBg, border:`1px solid ${c.accentBorder}` }}>
          <h2 style={{ fontSize:17, fontWeight:800, marginBottom:14 }}>How tiers are assigned</h2>
          <p style={{ fontSize:14, color:c.textSub, lineHeight:1.75, marginBottom:14 }}>
            After all 10 layers are calculated, your final score determines your tier at each school:
          </p>
          {[
            { tier:"Safety", threshold:"Score ≥ 100", desc:"You're above the median. Strong probability of acceptance.", color:"#27AE60" },
            { tier:"Target", threshold:"Score 60–99", desc:"Your stats are in range. Competitive but not guaranteed.", color:"#4A6CF7" },
            { tier:"Reach",  threshold:"Score 22–59", desc:"Below the median or at a highly selective school. Worth including, but not bankable.", color:"#D97706" },
            { tier:"Not listed", threshold:"Score < 22", desc:"Too far outside the typical admitted range. We don't include these to protect your application budget.", color:"#64748B" },
          ].map(({ tier, threshold, desc, color }) => (
            <div key={tier} style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:12 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:color, marginTop:5, flexShrink:0 }} />
              <div>
                <span style={{ fontSize:13, fontWeight:700, color }}>{tier}</span>
                <span style={{ fontSize:12, color:c.textMuted, marginLeft:8 }}>{threshold}</span>
                <div style={{ fontSize:13, color:c.textSub, marginTop:2 }}>{desc}</div>
              </div>
            </div>
          ))}
          <p style={{ fontSize:12, color:c.textMuted, marginTop:10, lineHeight:1.6, fontStyle:"italic", margin:0 }}>
            For URiM and first-generation applicants, thresholds are adjusted to 115 / 70 / 30 based on documented institutional priority patterns at equity-focused programs.
          </p>
        </div>

        {/* Data sources */}
        <div style={{ ...card, padding:"24px 28px", marginBottom:32 }}>
          <h2 style={{ fontSize:16, fontWeight:800, marginBottom:12 }}>Data sources</h2>
          <p style={{ fontSize:13, color:c.textSub, lineHeight:1.75 }}>
            School statistics (GPA averages, MCAT ranges, acceptance rates, fee amounts) are sourced from MSAR (Medical School Admission Requirements), AAMC and AACOMAS published data, and individual school websites. Mission statements are reviewed directly from each school's published materials. Our dataset covers 115+ MD and DO programs and is updated annually. We note where data is estimated due to limited public disclosure.
          </p>
        </div>

        <div style={{ textAlign:"center" }}>
          <button style={{ ...btnP, fontSize:15, padding:"14px 36px" }} className="hov-btn" onClick={() => setPage("form")}>
            See your personalized list →
          </button>
        </div>
      </div>

      <footer style={{ borderTop:`1px solid ${c.border}`, padding:"24px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
        <span style={{ fontWeight:700, fontSize:13, cursor:"pointer" }} onClick={() => setPage("home")}>Applyst</span>
        <div style={{ display:"flex", gap:16 }}>{[{l:"Privacy",p:"privacy"},{l:"Terms",p:"terms"},{l:"About",p:"about"}].map(({l,p})=><span key={l} onClick={()=>setPage(p)} style={{ fontSize:12, color:c.textMuted, cursor:"pointer" }}>{l}</span>)}</div>
      </footer>
    </div>
  );

  // ─── PRIVACY POLICY PAGE ─────────────────────────────────────────────────
  if (page === "privacy") return (
    <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh" }}>
      <style>{globalCss}</style>
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:"rgba(248,247,244,0.94)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
        <Logo />
        <button style={{ ...btnG, padding:"9px 18px", fontSize:13 }} className="hov-ghost" onClick={() => setPage("home")}>← Back to home</button>
      </nav>

      <div style={{ maxWidth:720, margin:"0 auto", padding:"64px 32px 80px" }}>
        <h1 style={{ fontSize:36, fontWeight:900, letterSpacing:"-0.04em", marginBottom:8 }}>Privacy Policy</h1>
        <p style={{ fontSize:13, color:c.textMuted, marginBottom:40 }}>Last updated: January 2025</p>

        {[
          { title:"What we collect", body:"When you create an account, we store your name, email address, and the academic and experience information you enter into the Applyst form (GPA, MCAT, state, research hours, etc.). We do not collect payment information directly — if payment processing is implemented, it is handled by a third-party processor (Stripe) and we never see your card details." },
          { title:"How we use your data", body:"Your information is used solely to generate your school list, power the AI essay writer, and provide your application tracker. We do not sell your data to third parties. We do not share your data with medical schools, admissions consultants, or any external parties. We may use anonymized, aggregated data (e.g., average MCAT scores of users) to improve the algorithm." },
          { title:"Where your data is stored", body:"During beta, user data is stored in your browser's localStorage. This means your data lives on your device and is not transmitted to our servers unless you explicitly use a cloud-sync feature. This also means clearing your browser storage will remove your data. We plan to migrate to secure cloud storage (Supabase) for the full launch." },
          { title:"Cookies and analytics", body:"We may use basic analytics (such as Google Analytics or Plausible) to understand how users navigate the application. These tools may set cookies. We do not use advertising cookies or behavioral tracking. You can opt out of analytics via your browser's privacy settings." },
          { title:"Your rights", body:"You can delete your account and all associated data at any time by clearing your browser's localStorage or contacting us at val@apexmms.co. We will respond to data deletion requests within 30 days." },
          { title:"Children's privacy", body:"Applyst is intended for users 18 and older. We do not knowingly collect information from minors. If you believe a minor has created an account, please contact us and we will promptly delete the data." },
          { title:"Changes to this policy", body:"We may update this privacy policy as the product evolves. We will notify users of material changes via email or an in-app notice. Continued use of Applyst after notification constitutes acceptance of the updated policy." },
          { title:"Contact", body:"Questions about this policy? Email us at val@apexmms.co. We're a small team and will respond personally." },
        ].map(({ title, body }) => (
          <div key={title} style={{ marginBottom:32 }}>
            <h2 style={{ fontSize:17, fontWeight:800, color:c.text, marginBottom:10, letterSpacing:"-0.02em" }}>{title}</h2>
            <p style={{ fontSize:14, color:c.textSub, lineHeight:1.85, margin:0 }}>{body}</p>
          </div>
        ))}
      </div>

      <footer style={{ borderTop:`1px solid ${c.border}`, padding:"24px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
        <span style={{ fontWeight:700, fontSize:13, cursor:"pointer" }} onClick={() => setPage("home")}>Applyst</span>
        <div style={{ display:"flex", gap:16 }}>{[{l:"Terms",p:"terms"},{l:"About",p:"about"},{l:"Home",p:"home"}].map(({l,p})=><span key={l} onClick={()=>setPage(p)} style={{ fontSize:12, color:c.textMuted, cursor:"pointer" }}>{l}</span>)}</div>
      </footer>
    </div>
  );

  // ─── TERMS OF SERVICE PAGE ───────────────────────────────────────────────
  if (page === "terms") return (
    <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh" }}>
      <style>{globalCss}</style>
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:"rgba(248,247,244,0.94)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
        <Logo />
        <button style={{ ...btnG, padding:"9px 18px", fontSize:13 }} className="hov-ghost" onClick={() => setPage("home")}>← Back to home</button>
      </nav>

      <div style={{ maxWidth:720, margin:"0 auto", padding:"64px 32px 80px" }}>
        <h1 style={{ fontSize:36, fontWeight:900, letterSpacing:"-0.04em", marginBottom:8 }}>Terms of Service</h1>
        <p style={{ fontSize:13, color:c.textMuted, marginBottom:40 }}>Last updated: January 2025</p>

        {[
          { title:"Acceptance of terms", body:"By accessing or using Applyst, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the service." },
          { title:"What Applyst is", body:"Applyst is a school list optimization tool for medical school applicants. It uses a scoring algorithm and publicly available admissions data to help you build a personalized Reach / Target / Safety school list. Applyst is an informational tool — it is not an official admissions service, does not have relationships with any medical school, and does not guarantee any outcome." },
          { title:"No guarantee of outcomes", body:"Using Applyst does not guarantee admission to any medical school. School list recommendations are based on statistical modeling and publicly available data, not insider knowledge. Admissions decisions involve human judgment, context, and factors that no algorithm can fully predict. Applyst provides information to support your decision-making — not replace it." },
          { title:"Account and data", body:"You are responsible for maintaining the security of your account. You agree not to share your account credentials or use another person's account. You retain ownership of the personal data you enter. By using the service, you grant us the right to use your anonymized, aggregated data to improve the algorithm and service." },
          { title:"Free and paid tiers", body:"Applyst offers a free tier with limited features and a one-time paid upgrade ($49) for full access. The paid upgrade covers one application cycle. We reserve the right to change pricing for future cycles with reasonable notice. Refunds are available within 7 days of purchase if the product did not work as described — contact val@apexmms.co." },
          { title:"Acceptable use", body:"You agree not to use Applyst to scrape data, reverse-engineer the algorithm, create competing products based on our methodology, or misrepresent your profile data in any way that could mislead other users or harm the integrity of the service." },
          { title:"Disclaimer of warranties", body:'Applyst is provided "as is" without warranties of any kind, express or implied. We do not warrant that the service will be error-free, uninterrupted, or that the algorithm will produce accurate results in every case. We are continuously improving the scoring model based on new data.' },
          { title:"Limitation of liability", body:"To the maximum extent permitted by law, Applyst shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service, including but not limited to rejected applications, financial losses, or missed opportunities." },
          { title:"Changes to these terms", body:"We may update these terms as the product evolves. We will notify users of material changes. Continued use after notification constitutes acceptance." },
          { title:"Contact", body:"Questions about these terms? Email val@apexmms.co." },
        ].map(({ title, body }) => (
          <div key={title} style={{ marginBottom:32 }}>
            <h2 style={{ fontSize:17, fontWeight:800, color:c.text, marginBottom:10, letterSpacing:"-0.02em" }}>{title}</h2>
            <p style={{ fontSize:14, color:c.textSub, lineHeight:1.85, margin:0 }}>{body}</p>
          </div>
        ))}
      </div>

      <footer style={{ borderTop:`1px solid ${c.border}`, padding:"24px 40px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
        <span style={{ fontWeight:700, fontSize:13, cursor:"pointer" }} onClick={() => setPage("home")}>Applyst</span>
        <div style={{ display:"flex", gap:16 }}>{[{l:"Privacy",p:"privacy"},{l:"About",p:"about"},{l:"Home",p:"home"}].map(({l,p})=><span key={l} onClick={()=>setPage(p)} style={{ fontSize:12, color:c.textMuted, cursor:"pointer" }}>{l}</span>)}</div>
      </footer>
    </div>
  );

  // ─── CONTACT PAGE ─────────────────────────────────────────────────────────
  if (page === "contact") return (
    <div style={{ fontFamily:"'Epilogue','DM Sans',system-ui,sans-serif", background:c.bg, color:c.text, minHeight:"100vh" }}>
      <style>{globalCss}</style>
      <nav style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 40px", borderBottom:`1px solid ${c.border}`, background:"rgba(248,247,244,0.94)", backdropFilter:"blur(16px)", position:"sticky", top:0, zIndex:100 }}>
        <Logo />
        <button style={{ ...btnG, padding:"9px 18px", fontSize:13 }} className="hov-ghost" onClick={() => setPage("home")}>← Back to home</button>
      </nav>
      <div style={{ maxWidth:560, margin:"0 auto", padding:"80px 32px", textAlign:"center" }}>
        <div style={{ fontSize:40, marginBottom:20 }}>👋</div>
        <h1 style={{ fontSize:36, fontWeight:900, letterSpacing:"-0.04em", marginBottom:14 }}>Get in touch</h1>
        <p style={{ fontSize:16, color:c.textSub, lineHeight:1.75, marginBottom:36 }}>
          Questions, feedback, partnership ideas, bug reports — we read everything and respond personally.
        </p>
        <div style={{ display:"flex", flexDirection:"column", gap:14, alignItems:"stretch" }}>
          <a href="mailto:val@apexmms.co" style={{ ...btnP, fontSize:15, padding:"15px 32px", textDecoration:"none", display:"block", textAlign:"center" }} className="hov-btn">
            📧 val@apexmms.co
          </a>
          <p style={{ fontSize:13, color:c.textMuted }}>Pre-health advisors and student organizations — we'd especially love to hear from you.</p>
        </div>
      </div>
    </div>
  );

return null;
}