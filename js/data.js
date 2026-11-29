/* ------------------------------------------------------------------
   Pipeline CRM — seed data
   Dates are generated relative to today so the demo always looks live.
------------------------------------------------------------------ */

const dayOffset = (n) => {
  const t = new Date();
  t.setDate(t.getDate() + n);
  return t.toISOString().slice(0, 10);
};

const STAGES = [
  { id: 'lead',      name: 'Lead in',       criterion: 'Inbound form or list import. No contact made yet.' },
  { id: 'qualified', name: 'Qualified',     criterion: 'Budget, authority and a named problem confirmed on a call.' },
  { id: 'demo',      name: 'Demo booked',   criterion: 'A demo is in the calendar with a decision maker present.' },
  { id: 'proposal',  name: 'Proposal sent', criterion: 'Written pricing has been sent and acknowledged.' },
  { id: 'won',       name: 'Won',           criterion: 'Contract signed and countersigned.' },
  { id: 'lost',      name: 'Lost',          criterion: 'Prospect declined, went silent for 30 days, or chose a competitor.' }
];

const OWNERS = ['Iunus B.', 'Elif K.', 'Mert A.', 'Dana S.'];

const SEED_COMPANIES = [
  { id: 'c01', name: 'Northwind Logistics', industry: 'Logistics',     employees: 240,  website: 'northwind.example.com',  country: 'Netherlands' },
  { id: 'c02', name: 'Atlas Freight',       industry: 'Logistics',     employees: 1200, website: 'atlasfreight.example.com', country: 'Germany' },
  { id: 'c03', name: 'Verdana Health',      industry: 'Healthcare',    employees: 540,  website: 'verdana.example.com',    country: 'Sweden' },
  { id: 'c04', name: 'Kestrel Analytics',   industry: 'Software',      employees: 85,   website: 'kestrel.example.com',    country: 'UK' },
  { id: 'c05', name: 'Bosphorus Retail',    industry: 'Retail',        employees: 3100, website: 'bosphorus.example.com',  country: 'Türkiye' },
  { id: 'c06', name: 'Lumen Energy',        industry: 'Energy',        employees: 760,  website: 'lumen.example.com',      country: 'Spain' },
  { id: 'c07', name: 'Pike & Rowe',         industry: 'Legal',         employees: 120,  website: 'pikerowe.example.com',   country: 'UK' },
  { id: 'c08', name: 'Halcyon Media',       industry: 'Media',         employees: 310,  website: 'halcyon.example.com',    country: 'France' },
  { id: 'c09', name: 'Tessera Bank',        industry: 'Finance',       employees: 4500, website: 'tessera.example.com',    country: 'Switzerland' },
  { id: 'c10', name: 'Driftwood Hotels',    industry: 'Hospitality',   employees: 980,  website: 'driftwood.example.com',  country: 'Portugal' },
  { id: 'c11', name: 'Orbit Robotics',      industry: 'Manufacturing', employees: 150,  website: 'orbitrobotics.example.com', country: 'Poland' },
  { id: 'c12', name: 'Marrow Foods',        industry: 'FMCG',          employees: 2200, website: 'marrow.example.com',     country: 'Italy' },
  { id: 'c13', name: 'Cobalt Insurance',    industry: 'Insurance',     employees: 1700, website: 'cobalt.example.com',     country: 'Ireland' },
  { id: 'c14', name: 'Fenwick Education',   industry: 'Education',     employees: 430,  website: 'fenwick.example.com',    country: 'UK' },
  { id: 'c15', name: 'Sable Property',      industry: 'Real estate',   employees: 65,   website: 'sable.example.com',      country: 'Türkiye' },
  { id: 'c16', name: 'Ridgeline Mining',    industry: 'Mining',        employees: 890,  website: 'ridgeline.example.com',  country: 'Finland' },
  { id: 'c17', name: 'Juniper Labs',        industry: 'Biotech',       employees: 210,  website: 'juniperlabs.example.com', country: 'Denmark' },
  { id: 'c18', name: 'Quay Shipping',       industry: 'Logistics',     employees: 1400, website: 'quay.example.com',       country: 'Greece' }
];

const SEED_CONTACTS = [
  { id: 'p01', companyId: 'c01', name: 'Marieke de Vries', role: 'Head of Operations',   email: 'm.devries@northwind.example.com',  phone: '+31 20 555 0142' },
  { id: 'p02', companyId: 'c01', name: 'Joost Bakker',     role: 'IT Manager',           email: 'j.bakker@northwind.example.com',   phone: '+31 20 555 0188' },
  { id: 'p03', companyId: 'c02', name: 'Lena Hoffmann',    role: 'COO',                  email: 'l.hoffmann@atlasfreight.example.com', phone: '+49 40 555 0231' },
  { id: 'p04', companyId: 'c03', name: 'Erik Lindqvist',   role: 'CFO',                  email: 'e.lindqvist@verdana.example.com',  phone: '+46 8 555 0190' },
  { id: 'p05', companyId: 'c03', name: 'Anna Sjöberg',     role: 'Procurement Lead',     email: 'a.sjoberg@verdana.example.com',    phone: '+46 8 555 0191' },
  { id: 'p06', companyId: 'c04', name: 'Tom Whitfield',    role: 'Founder',              email: 'tom@kestrel.example.com',          phone: '+44 20 7946 0101' },
  { id: 'p07', companyId: 'c05', name: 'Deniz Yalçın',     role: 'Head of Digital',      email: 'd.yalcin@bosphorus.example.com',   phone: '+90 212 555 0167' },
  { id: 'p08', companyId: 'c05', name: 'Selin Arslan',     role: 'CRM Owner',            email: 's.arslan@bosphorus.example.com',   phone: '+90 212 555 0168' },
  { id: 'p09', companyId: 'c06', name: 'Pablo Serrano',    role: 'VP Technology',        email: 'p.serrano@lumen.example.com',      phone: '+34 91 555 0122' },
  { id: 'p10', companyId: 'c07', name: 'Harriet Rowe',     role: 'Managing Partner',     email: 'h.rowe@pikerowe.example.com',      phone: '+44 20 7946 0177' },
  { id: 'p11', companyId: 'c08', name: 'Claire Dubois',    role: 'Director of Sales',    email: 'c.dubois@halcyon.example.com',     phone: '+33 1 55 55 0144' },
  { id: 'p12', companyId: 'c09', name: 'Markus Baumann',   role: 'Head of Innovation',   email: 'm.baumann@tessera.example.com',    phone: '+41 44 555 0199' },
  { id: 'p13', companyId: 'c09', name: 'Sophie Keller',    role: 'Procurement',          email: 's.keller@tessera.example.com',     phone: '+41 44 555 0200' },
  { id: 'p14', companyId: 'c10', name: 'Rui Almeida',      role: 'Revenue Director',     email: 'r.almeida@driftwood.example.com',  phone: '+351 21 555 0133' },
  { id: 'p15', companyId: 'c11', name: 'Kasia Nowak',      role: 'Plant Director',       email: 'k.nowak@orbitrobotics.example.com', phone: '+48 22 555 0155' },
  { id: 'p16', companyId: 'c12', name: 'Giulia Ferrari',   role: 'Head of Trade Sales',  email: 'g.ferrari@marrow.example.com',     phone: '+39 02 555 0178' },
  { id: 'p17', companyId: 'c13', name: 'Declan Murphy',    role: 'Transformation Lead',  email: 'd.murphy@cobalt.example.com',      phone: '+353 1 555 0112' },
  { id: 'p18', companyId: 'c14', name: 'Priya Raman',      role: 'Operations Director',  email: 'p.raman@fenwick.example.com',      phone: '+44 161 555 0166' },
  { id: 'p19', companyId: 'c15', name: 'Emre Doğan',       role: 'Founder',              email: 'emre@sable.example.com',           phone: '+90 242 555 0121' },
  { id: 'p20', companyId: 'c16', name: 'Aino Virtanen',    role: 'Head of Supply Chain', email: 'a.virtanen@ridgeline.example.com', phone: '+358 9 555 0147' },
  { id: 'p21', companyId: 'c17', name: 'Nils Jensen',      role: 'Lab Operations',       email: 'n.jensen@juniperlabs.example.com', phone: '+45 33 555 0139' },
  { id: 'p22', companyId: 'c18', name: 'Yannis Pappas',    role: 'Commercial Director',  email: 'y.pappas@quay.example.com',        phone: '+30 21 555 0184' },
  { id: 'p23', companyId: 'c02', name: 'Felix Braun',      role: 'Head of IT',           email: 'f.braun@atlasfreight.example.com', phone: '+49 40 555 0232' },
  { id: 'p24', companyId: 'c04', name: 'Rosa Pike',        role: 'Head of Product',      email: 'rosa@kestrel.example.com',         phone: '+44 20 7946 0102' },
  { id: 'p25', companyId: 'c06', name: 'Lucía Ortega',     role: 'Finance Manager',      email: 'l.ortega@lumen.example.com',       phone: '+34 91 555 0123' },
  { id: 'p26', companyId: 'c10', name: 'Beatriz Costa',    role: 'IT Lead',              email: 'b.costa@driftwood.example.com',    phone: '+351 21 555 0134' },
  { id: 'p27', companyId: 'c12', name: 'Marco Rossi',      role: 'CIO',                  email: 'm.rossi@marrow.example.com',       phone: '+39 02 555 0179' },
  { id: 'p28', companyId: 'c16', name: 'Juhani Koskinen',  role: 'CFO',                  email: 'j.koskinen@ridgeline.example.com', phone: '+358 9 555 0148' }
];

const SEED_DEALS = [
  { id: 'd01', companyId: 'c01', contactId: 'p01', title: 'Fleet dispatch platform, 40 seats', value: 48000,  stage: 'proposal',  owner: 'Iunus B.', closeDate: dayOffset(12),  createdAt: dayOffset(-46) },
  { id: 'd02', companyId: 'c02', contactId: 'p03', title: 'Annual licence renewal',           value: 126000, stage: 'qualified', owner: 'Elif K.',  closeDate: dayOffset(38),  createdAt: dayOffset(-21) },
  { id: 'd03', companyId: 'c03', contactId: 'p04', title: 'Clinical scheduling rollout',      value: 87500,  stage: 'demo',      owner: 'Iunus B.', closeDate: dayOffset(25),  createdAt: dayOffset(-33) },
  { id: 'd04', companyId: 'c04', contactId: 'p06', title: 'Startup plan, 12 seats',           value: 9600,   stage: 'won',       owner: 'Mert A.',  closeDate: dayOffset(-8),  createdAt: dayOffset(-61) },
  { id: 'd05', companyId: 'c05', contactId: 'p07', title: 'Store network pilot',              value: 215000, stage: 'proposal',  owner: 'Elif K.',  closeDate: dayOffset(6),   createdAt: dayOffset(-72) },
  { id: 'd06', companyId: 'c06', contactId: 'p09', title: 'Field service module',             value: 64000,  stage: 'lead',      owner: 'Dana S.',  closeDate: dayOffset(55),  createdAt: dayOffset(-5)  },
  { id: 'd07', companyId: 'c07', contactId: 'p10', title: 'Matter tracking, 30 seats',        value: 36000,  stage: 'lost',      owner: 'Mert A.',  closeDate: dayOffset(-15), createdAt: dayOffset(-88) },
  { id: 'd08', companyId: 'c08', contactId: 'p11', title: 'Campaign reporting add-on',        value: 28500,  stage: 'demo',      owner: 'Iunus B.', closeDate: dayOffset(19),  createdAt: dayOffset(-27) },
  { id: 'd09', companyId: 'c09', contactId: 'p12', title: 'Enterprise rollout, phase one',    value: 340000, stage: 'qualified', owner: 'Elif K.',  closeDate: dayOffset(74),  createdAt: dayOffset(-18) },
  { id: 'd10', companyId: 'c10', contactId: 'p14', title: 'Revenue management suite',         value: 92000,  stage: 'proposal',  owner: 'Dana S.',  closeDate: dayOffset(-3),  createdAt: dayOffset(-54) },
  { id: 'd11', companyId: 'c11', contactId: 'p15', title: 'Shop floor integration',           value: 54000,  stage: 'demo',      owner: 'Mert A.',  closeDate: dayOffset(31),  createdAt: dayOffset(-29) },
  { id: 'd12', companyId: 'c12', contactId: 'p16', title: 'Trade promotion planning',         value: 148000, stage: 'lead',      owner: 'Iunus B.', closeDate: dayOffset(66),  createdAt: dayOffset(-3)  },
  { id: 'd13', companyId: 'c13', contactId: 'p17', title: 'Claims workflow migration',        value: 198000, stage: 'won',       owner: 'Elif K.',  closeDate: dayOffset(-22), createdAt: dayOffset(-104) },
  { id: 'd14', companyId: 'c14', contactId: 'p18', title: 'Campus licence, 200 staff',        value: 41000,  stage: 'qualified', owner: 'Dana S.',  closeDate: dayOffset(43),  createdAt: dayOffset(-16) },
  { id: 'd15', companyId: 'c15', contactId: 'p19', title: 'Agency starter plan',              value: 7200,   stage: 'won',       owner: 'Iunus B.', closeDate: dayOffset(-5),  createdAt: dayOffset(-37) },
  { id: 'd16', companyId: 'c16', contactId: 'p20', title: 'Supply chain visibility',          value: 112000, stage: 'demo',      owner: 'Mert A.',  closeDate: dayOffset(28),  createdAt: dayOffset(-41) },
  { id: 'd17', companyId: 'c17', contactId: 'p21', title: 'Sample tracking pilot',            value: 23000,  stage: 'lead',      owner: 'Dana S.',  closeDate: dayOffset(49),  createdAt: dayOffset(-7)  },
  { id: 'd18', companyId: 'c18', contactId: 'p22', title: 'Port operations module',           value: 78000,  stage: 'proposal',  owner: 'Elif K.',  closeDate: dayOffset(9),   createdAt: dayOffset(-58) },
  { id: 'd19', companyId: 'c02', contactId: 'p23', title: 'Warehouse add-on, 15 sites',       value: 67000,  stage: 'lost',      owner: 'Dana S.',  closeDate: dayOffset(-30), createdAt: dayOffset(-95) },
  { id: 'd20', companyId: 'c04', contactId: 'p24', title: 'Seat expansion to 40',             value: 18400,  stage: 'qualified', owner: 'Mert A.',  closeDate: dayOffset(34),  createdAt: dayOffset(-12) },
  { id: 'd21', companyId: 'c06', contactId: 'p25', title: 'Billing integration',              value: 31000,  stage: 'demo',      owner: 'Iunus B.', closeDate: dayOffset(21),  createdAt: dayOffset(-24) },
  { id: 'd22', companyId: 'c09', contactId: 'p13', title: 'Compliance reporting module',      value: 86000,  stage: 'lead',      owner: 'Elif K.',  closeDate: dayOffset(61),  createdAt: dayOffset(-2)  },
  { id: 'd23', companyId: 'c10', contactId: 'p26', title: 'Property management connector',    value: 44000,  stage: 'qualified', owner: 'Dana S.',  closeDate: dayOffset(40),  createdAt: dayOffset(-19) },
  { id: 'd24', companyId: 'c12', contactId: 'p27', title: 'Data warehouse sync',              value: 59000,  stage: 'proposal',  owner: 'Mert A.',  closeDate: dayOffset(15),  createdAt: dayOffset(-49) },
  { id: 'd25', companyId: 'c16', contactId: 'p28', title: 'Finance module, 3 regions',        value: 134000, stage: 'won',       owner: 'Iunus B.', closeDate: dayOffset(-12), createdAt: dayOffset(-79) },
  { id: 'd26', companyId: 'c01', contactId: 'p02', title: 'Driver mobile app',                value: 26000,  stage: 'demo',      owner: 'Dana S.',  closeDate: dayOffset(23),  createdAt: dayOffset(-26) },
  { id: 'd27', companyId: 'c03', contactId: 'p05', title: 'Procurement analytics',            value: 52000,  stage: 'lead',      owner: 'Mert A.',  closeDate: dayOffset(58),  createdAt: dayOffset(-4)  },
  { id: 'd28', companyId: 'c05', contactId: 'p08', title: 'Loyalty data migration',           value: 71000,  stage: 'qualified', owner: 'Iunus B.', closeDate: dayOffset(36),  createdAt: dayOffset(-14) },
  { id: 'd29', companyId: 'c08', contactId: 'p11', title: 'Second brand licence',             value: 19800,  stage: 'lost',      owner: 'Elif K.',  closeDate: dayOffset(-40), createdAt: dayOffset(-110) },
  { id: 'd30', companyId: 'c11', contactId: 'p15', title: 'Predictive maintenance pilot',     value: 96000,  stage: 'proposal',  owner: 'Dana S.',  closeDate: dayOffset(4),   createdAt: dayOffset(-51) },
  { id: 'd31', companyId: 'c13', contactId: 'p17', title: 'Broker portal, phase two',         value: 157000, stage: 'demo',      owner: 'Mert A.',  closeDate: dayOffset(27),  createdAt: dayOffset(-35) },
  { id: 'd32', companyId: 'c14', contactId: 'p18', title: 'Student records connector',        value: 22500,  stage: 'won',       owner: 'Elif K.',  closeDate: dayOffset(-18), createdAt: dayOffset(-68) },
  { id: 'd33', companyId: 'c17', contactId: 'p21', title: 'Research data platform',           value: 103000, stage: 'qualified', owner: 'Iunus B.', closeDate: dayOffset(47),  createdAt: dayOffset(-23) },
  { id: 'd34', companyId: 'c18', contactId: 'p22', title: 'Customs documentation module',     value: 38500,  stage: 'lead',      owner: 'Elif K.',  closeDate: dayOffset(52),  createdAt: dayOffset(-9)  }
];

const SEED_ACTIVITIES = [
  { id: 'a01', dealId: 'd01', type: 'call',    note: 'Walked through pricing tiers. Marieke wants a 3-year option.', date: dayOffset(-4),  done: true  },
  { id: 'a02', dealId: 'd01', type: 'task',    note: 'Send revised proposal with 3-year pricing',                    date: dayOffset(-1),  done: false },
  { id: 'a03', dealId: 'd02', type: 'email',   note: 'Renewal terms sent to Lena for internal review.',               date: dayOffset(-6),  done: true  },
  { id: 'a04', dealId: 'd02', type: 'task',    note: 'Chase renewal decision',                                        date: dayOffset(3),   done: false },
  { id: 'a05', dealId: 'd03', type: 'meeting', note: 'Demo with clinical ops team, 8 attendees.',                      date: dayOffset(2),   done: false },
  { id: 'a06', dealId: 'd05', type: 'task',    note: 'Legal review of pilot contract',                                 date: dayOffset(-2),  done: false },
  { id: 'a07', dealId: 'd05', type: 'call',    note: 'Deniz confirmed budget approved for Q1 pilot.',                  date: dayOffset(-9),  done: true  },
  { id: 'a08', dealId: 'd09', type: 'meeting', note: 'Architecture review with Tessera security team.',                date: dayOffset(5),   done: false },
  { id: 'a09', dealId: 'd10', type: 'task',    note: 'Proposal expired, re-confirm scope with Rui',                    date: dayOffset(-3),  done: false },
  { id: 'a10', dealId: 'd11', type: 'meeting', note: 'Shop floor walkthrough in Gdańsk.',                              date: dayOffset(8),   done: false },
  { id: 'a11', dealId: 'd13', type: 'note',    note: 'Signed. Kickoff scheduled for next month.',                      date: dayOffset(-22), done: true  },
  { id: 'a12', dealId: 'd16', type: 'email',   note: 'Sent integration spec to Aino.',                                 date: dayOffset(-5),  done: true  },
  { id: 'a13', dealId: 'd18', type: 'task',    note: 'Follow up on proposal sent 9 days ago',                          date: dayOffset(-1),  done: false },
  { id: 'a14', dealId: 'd24', type: 'call',    note: 'Marco raised concerns about sync latency.',                      date: dayOffset(-7),  done: true  },
  { id: 'a15', dealId: 'd30', type: 'task',    note: 'Prepare ROI model for maintenance pilot',                        date: dayOffset(1),   done: false },
  { id: 'a16', dealId: 'd31', type: 'meeting', note: 'Phase two scoping session.',                                     date: dayOffset(6),   done: false },
  { id: 'a17', dealId: 'd07', type: 'note',    note: 'Lost to incumbent. Revisit at renewal in 11 months.',            date: dayOffset(-15), done: true  },
  { id: 'a18', dealId: 'd19', type: 'note',    note: 'No budget this cycle. Felix suggested re-engaging in Q3.',       date: dayOffset(-30), done: true  },
  { id: 'a19', dealId: 'd22', type: 'task',    note: 'Qualify compliance requirements with Sophie',                    date: dayOffset(4),   done: false },
  { id: 'a20', dealId: 'd28', type: 'email',   note: 'Migration questionnaire sent to Selin.',                         date: dayOffset(-2),  done: true  }
];
