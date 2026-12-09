// Model samples are data, never observations. No runtime downloads or interpolation.
// Selected native evolution-grid rows [age Gyr, Teff K, log10 L/L☉, radius R☉].
// Sonora Bobcat (Marley et al. 2021), cloud-free, [M/H]=0 and solar C/O, CC BY 4.0.
// https://zenodo.org/records/5063476 ; exact source mirrored in the pinned SEDA table below.
export const MODEL_SOURCES = {
  sonora: {title:'Marley et al. · Sonora Bobcat evolution grids (CC BY 4.0)',url:'https://zenodo.org/records/5063476'},
  sonoraRows: {title:'Exact solar-composition input table · pinned SEDA mirror',url:'https://github.com/suarezgenaro/seda/blob/c1bc1d2dea7a1ce25d8621725ca3f1b909bf82a6/seda/evolution_aux/Sonora_Bobcat/nc%2B0.0_co1.0_mass'},
  mistGrids: {title:'Official MIST model grids',url:'https://mist.science/model_grids.html'},
  mistArchive: {title:'MIST v1.0 solar rotating EEP data · CC BY 4.0',url:'https://zenodo.org/records/8008601'},
  mistPaper: {title:'Choi et al. · MIST solar-scaled models',url:'https://doi.org/10.3847/0004-637X/823/2/102'},
  stelumArchive: {title:'Bédard et al. · STELUM Q-branch cooling sequences (CC BY 4.0)',url:'https://doi.org/10.5281/zenodo.10201676'},
  stelumPaper: {title:'Bédard, Blouin & Cheng · White-dwarf cooling',url:'https://doi.org/10.1038/s41586-024-07102-y'},
  mistCooling: {title:'MIST white-dwarf cooling archive (CC BY 4.0)',url:'https://doi.org/10.5281/zenodo.15242047'},
};
const solarRadiusKm=695700;
const sonoraModels = [
  [.015, [[.01,2258,-3.072,.19],[.03,2109,-3.292,.1691],[.1,1307,-4.396,.1236],[.3,894,-5.143,.1117],[1,609,-5.863,.1053],[3,447,-6.431,.1014],[10,325,-7.015,.0981]]],
  [.03, [[.03,2405,-3.104,.1615],[.1,1909,-3.737,.1237],[.3,1437,-4.355,.1072],[1,1003,-5.065,.0972],[3,712,-5.706,.0922],[10,498,-6.361,.0886]]],
  [.06, [[.3,2279,-3.516,.112],[1,1738,-4.145,.0932],[3,1300,-4.739,.0841],[10,889,-5.46,.0784]]]
].map(([m,rows])=>({
  id:'sonora-'+m.toString().replace('.','-'), name:'Sonora Bobcat · '+m+' M☉', group:'Model tracks',
  evidence:'Numerical model · sampled native grid', component:'model thermal photosphere',
  description:'Cloud-free solar-metallicity and solar C/O cooling at fixed mass (Marley et al.). '+rows[0][0]+'–'+rows.at(-1)[0]+' Gyr. Connected lines guide the eye between selected native rows; neither playback nor line interpolation is model time.',
  hr:rows.map(([,t,l])=>[t,l]),
  structure:rows.map(([,t,l,r])=>[m,r*solarRadiusKm]),
  agesGyr:rows.map(([age])=>age),
  sourceIds:['sonora','sonoraRows']
}));

// MIST v1.0 (not the existing v1.2 contract), EEP native rows
// [EEP, age yr, temperature K (=10^log_Teff, rounded), log10 L/L☉].
// [Fe/H]=0, [α/Fe]=0, v/vcrit=.4, MESA r7503. No fabricated endpoints.
const mistInputs = [
  [0.5, [[1,4076.81019,3863.93,1.062629],[65,123219.475,3925.99,.436309],[129,3428104.19,3692.68,-.587165],[161,18201794.8,3664.98,-1.067082],[202,159980614,3797.57,-1.406649],[257,2296307650,3776.95,-1.405547],[289,7912908730,3786.76,-1.384048]]],
  [1, [[1,1764.44008,4085.16,1.747817],[58,33150.3731,4335.73,1.258386],[115,592675.381,4491.04,.480491],[172,10464826.6,4405.46,-.323859],[202,41787144.5,5707.38,-.127119],[286,605053920,5740.21,-.094096],[353,4498279380,5846.85,.041021],[400,6733439030,5880.92,.141353],[454,9918706210,5684.31,.358395],[514,11209389000,4529.95,1.404126],[571,11327315900,3679.15,2.625066],[605,11336099200,3070.34,3.377813],[631,11337836100,4610.07,1.673382],[707,11447280000,4278.21,2.005804],[742,11452401900,4150.36,2.148584],[808,11461174100,3445.83,3.002338]]],
  [8, [[1,274.532161,4087.01,3.472143],[115,29984.0874,4918.96,2.810564],[172,146769.441,13177.9,3.466385],[202,278431.279,23593.65,3.492693],[286,3402899.81,22259.44,3.440768],[353,26709157.6,20335.83,3.647439],[400,34500361.5,18037.27,3.758512],[454,36851819.1,18578.61,3.824186],[514,36947595,9219.45,3.833327],[571,36972556.1,4645.06,3.618631],[605,37045365.8,3757.71,4.03105],[631,37233984.2,3777.97,4.013034],[685,40956395.2,5956.79,3.992276],[707,41157879.4,3881.37,3.919748],[742,41294367,3501.35,4.335542],[799,41336423.8,3407.58,4.473625],[808,41338339.4,3454.05,4.41111]]]
];
const mistModels = mistInputs.map(([mass,rows])=>({
  id:'mist-v1-0-'+mass.toString().replace('.','-'), name:'MIST v1.0 · '+mass+' M☉ initial',group:'Model tracks',
  evidence:'Numerical model · sampled MIST EEP', component:'model stellar photosphere',
  description:'MIST v1.0 solar-scaled EEP model, [Fe/H]=[α/Fe]=0, v/vcrit=0.4. Selected native rows: no fitted observations, remnant cooling, or explosion endpoint. Track segments guide the eye, not physical time.'+(mass===0.5?' Only the early portion is shown; the model continues past the present age of the universe.':''),
  hr:rows.map(([, ,t,l])=>[t,l]), agesGyr:rows.map(([,age])=>age/1e9), eep:rows.map(([i])=>i),
  sourceIds:['mistArchive','mistPaper']
}));
// STELUM 1 M☉ standard (not distillation) sequence. [age Gyr, Teff K, logL, radius R☉].
const stelum = [[0,60001.17,-.083451,.00842237],[.010572,39196.11,-.859184,.00807981],[.048075,32436.88,-1.197208,.00799461],[.09824,27694.43,-1.477429,.00794292],[.19905,22486.64,-1.845153,.00788958],[.491266,16336.73,-2.406682,.00783084],[1.009267,12621.98,-2.858645,.00779654],[1.990083,10251.91,-3.22277,.00777115],[3.007091,8736.08,-3.502373,.0077564],[4.997918,6654.44,-3.977611,.00773483],[7.992372,5148.2,-4.426837,.00770459],[8.32956,4983.29,-4.483634,.00770246]];
const whiteDwarfModel = {
  id:'stelum-1',name:'STELUM white dwarf · 1 M☉',group:'Model tracks',
  evidence:'Numerical model · sampled cooling sequence',component:'model thermal photosphere',
  description:'Bédard, Blouin & Cheng: standard 1 M☉ sequence without distillation. H/He envelope masses are log q(H)=−6 and log q(He)=−3; core oxygen profile and ²²Ne abundance are those of the published model. No fitted observations.',
  hr:stelum.map(([,t,l])=>[t,l]),structure:stelum.map(([,t,l,r])=>[1,r*solarRadiusKm]),
  agesGyr:stelum.map(([age])=>age),sourceIds:['stelumArchive','stelumPaper']
};
export const MODEL_TRACKS = [...mistModels,...sonoraModels,whiteDwarfModel];
