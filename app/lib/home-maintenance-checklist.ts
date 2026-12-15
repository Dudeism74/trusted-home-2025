export const HOME_MAINTENANCE_SLUG = "home-maintenance-checklist";
export const HOME_MAINTENANCE_PUBLISHED_DATE = "2026-09-01";
export const HOME_MAINTENANCE_UPDATED_DATE = "2026-12-15";
export const HOME_MAINTENANCE_PUBLISHED_DATE_LABEL = "September 1, 2026";
export const HOME_MAINTENANCE_AFFILIATE_TAG = "themonthly-20";

type OptionalTool = "hygrometer" | "appliance thermometer" | "water alarm" | "vent cleaning kit";

export type MaintenanceTask = {
  tool?: OptionalTool;
  title: string;
  detail: string;
  scope: "Every home" | "If equipped" | "Climate dependent";
  href?: string;
};

export type MonthlyMaintenancePlan = {
  month: string;
  focus: string;
  summary: string;
  tasks: MaintenanceTask[];
};

export type MaintenanceProductRecommendation = {
  tool: OptionalTool;
  task: string;
  productName: string;
  amazonAsin: string;
  amazonUrl: string;
  reason: string;
  fitWarning: string;
  manufacturerSource: {
    label: string;
    url: string;
  };
};

export const homeMaintenanceProductRecommendations: MaintenanceProductRecommendation[] = [
  {
    task: "Measure indoor humidity",
    productName:
      "ThermoPro TP50 indoor hygrometer (now TempPro TempAir CORE TP50)",
    tool: "hygrometer",
    amazonAsin: "B01H1R0K68",
    amazonUrl: "https://www.amazon.com/dp/B01H1R0K68/ref=nosim?tag=themonthly-20",
    reason:
      "Its local display updates every 10 seconds, retains maximum and minimum readings until reset, and has stated accuracy of ±1°F and ±2–3% relative humidity.",
    fitWarning:
      "The manufacturer documents a local 10–99% relative-humidity measurement range with no wireless connection. Use it as a spot and trend aid, not remote monitoring or a whole-home diagnosis.",
    manufacturerSource: {
      label: "TempPro TP50 specifications (formerly ThermoPro)",
      url: "https://temppro.com/products/tp50-digital-indoor-hygrometer-thermometer",
    },
  },
  {
    task: "Verify refrigerator or freezer temperature",
    productName: "CDN FG80 refrigerator/freezer thermometer",
    tool: "appliance thermometer",
    amazonAsin: "B000095RC8",
    amazonUrl: "https://www.amazon.com/dp/B000095RC8/ref=nosim?tag=themonthly-20",
    reason:
      "The non-mercuric thermometer has a shatterproof case, stand-or-hang mounting, a -40°F to 80°F range, and stated accuracy of ±2°F.",
    fitWarning:
      "Use a separate thermometer in each compartment being monitored. This is a passive appliance-air thermometer, not a food probe, alarm, or data logger.",
    manufacturerSource: {
      label: "CDN FG80 specifications",
      url: "https://cdnmeasurement.com/products/fg80",
    },
  },
  {
    task: "Add an early warning near leak risks",
    productName: "Basement Watchdog BWD-HWA water alarm",
    tool: "water alarm",
    amazonAsin: "B000JOK11K",
    amazonUrl: "https://www.amazon.com/dp/B000JOK11K/ref=nosim?tag=themonthly-20",
    reason:
      "The local alarm has a stated 110 dB output, detects as little as 1/32 inch of water, and has a remote sensor panel on an attached 6-foot wire.",
    fitWarning:
      "The manufacturer documents only a local audible alarm, not a shutoff or phone alert. Install and test the required 9V battery, position the sensor as directed, and keep the alarm body dry.",
    manufacturerSource: {
      label: "Basement Watchdog BWD-HWA specifications",
      url: "https://basementwatchdog.com/product/watchdog-water-alarm/",
    },
  },
  {
    task: "Clean an accessible dryer-vent route",
    productName: "Gardus LintEater Pro RLE208 dryer-vent cleaning kit",
    tool: "vent cleaning kit",
    amazonAsin: "B06XTP3XD2",
    amazonUrl: "https://www.amazon.com/dp/B06XTP3XD2/ref=nosim?tag=themonthly-20",
    reason:
      "The drill-powered kit includes four 3-foot button-link rods for 12 feet of reach, a self-feeding auger brush, a 2.5-inch lint-trap brush, a blockage tool, and a vacuum adapter.",
    fitWarning:
      "Verify the duct material, diameter, route length, bends, and access before use. Stop if the duct is crushed, disconnected, damaged, inaccessible, or still blocked after safe cleaning.",
    manufacturerSource: {
      label: "Gardus LintEater Pro RLE208 specifications",
      url: "https://www.hy-c.com/gardus-product/linteater-pro-dryer-vent-cleaning-kit",
    },
  },
];

export const recurringMaintenanceTasks: MaintenanceTask[] = [
  {
    title: "Test smoke and carbon monoxide alarms",
    detail:
      "Use each alarm's test button once a month. Follow the manufacturer's replacement and battery instructions, and never disable an alarm to stop a nuisance alert.",
    scope: "Every home",
  },
  {
    title: "Inspect the heating or cooling filter",
    detail:
      "Check the filter monthly during heavy-use seasons. Clean a reusable filter or replace a disposable one when dirty, using the size and type specified for the equipment.",
    scope: "If equipped",
  },
  {
    title: "Look for active water and moisture problems",
    detail:
      "Scan beneath sinks, around toilets, near supply hoses, at ceilings, and along basement or crawlspace walls. Fix the water source before treating stains or mold as a surface-only problem.",
    scope: "Every home",
  },
  {
    title: "Clean the dryer lint filter before each load",
    detail:
      "Make this an every-load habit rather than a once-a-month task. A longer drying time is a reason to inspect the exhaust path, not to add more drying time automatically.",
    scope: "If equipped",
    href: "/dryer-not-heating",
  },
  {
    title: "Test GFCI receptacles with their test and reset buttons",
    detail:
      "Follow the device manufacturer's monthly test procedure. If it fails to trip or reset correctly, stop using the outlet and contact a qualified electrician.",
    scope: "If equipped",
    href: "/breaker-keeps-tripping",
  },
  {
    title: "Test the garage-door auto-reverse feature",
    detail:
      "Use the opener manufacturer's monthly reversal test. If the door fails the test, stop using the opener and call for qualified service.",
    scope: "If equipped",
  },
];

export const monthlyMaintenancePlans: MonthlyMaintenancePlan[] = [
  {
    month: "January",
    focus: "Heating, vents, and cold-weather leaks",
    summary:
      "Use the first cold stretch to find airflow restrictions and exterior openings while the symptoms are easy to notice.",
    tasks: [
      {
        title: "Check the HVAC filter and supply airflow",
        detail:
          "Replace or clean a dirty filter, then confirm furniture, rugs, and stored items are not blocking supply or return openings.",
        scope: "If equipped",
      },
      {
        title: "Keep combustion and exhaust vents clear",
        detail:
          "After snow, ice, or windblown debris, visually confirm accessible exterior vents are not blocked. Do not climb onto an icy roof.",
        scope: "Climate dependent",
      },
      {
        title: "Map window and door drafts",
        detail:
          "Find the actual leak path before choosing weatherstripping for a moving joint or caulk for a stationary gap.",
        scope: "Every home",
        href: "/stop-drafts-from-windows-without-replacement",
      },
      {
        title: "Test for radon if the home has never been tested",
        detail:
          "EPA recommends that all homes be tested. Retest after relevant renovations or when a previously unused lower level becomes occupied, following EPA test-placement guidance.",
        scope: "Every home",
      },
    ],
  },
  {
    month: "February",
    focus: "Bathroom ventilation and indoor moisture",
    summary:
      "Winter condensation makes this a useful month to verify that moisture is leaving the home instead of collecting on cold surfaces.",
    tasks: [
      {
        title: "Confirm the bathroom fan exhausts outdoors",
        detail:
          "Clean the grille with power off and check that the fan moves air. A running motor is not proof of adequate airflow.",
        scope: "If equipped",
        href: "/fix-noisy-bathroom-exhaust-fan",
      },
      {
        tool: "hygrometer",
        title: "Measure indoor humidity where condensation appears",
        detail:
          "Use a hygrometer instead of guessing. Persistent condensation calls for source control, ventilation, or dehumidification rather than paint alone.",
        scope: "Every home",
        href: "/prevent-bathroom-mold-growth-steps",
      },
      {
        tool: "water alarm",
        title: "Inspect under-sink plumbing and toilet bases",
        detail:
          "Look for active drips, swollen cabinet material, staining, or a toilet that refills between uses.",
        scope: "Every home",
        href: "/toilet-keeps-running",
      },
      {
        title: "Schedule annual water-heater service",
        detail:
          "Follow the unit's manual and use qualified service for flushing, temperature-and-pressure relief valve checks, combustion work, or any task you cannot perform safely.",
        scope: "If equipped",
        href: "/water-heater-not-providing-hot-water-solutions",
      },
      {
        title: "Run the first six-month electrical safety scan",
        detail:
          "Look for damaged cords, hot or discolored receptacles, loose plugs, overloaded power strips, and extension cords used as permanent wiring. Stop using damaged equipment.",
        scope: "Every home",
        href: "/breaker-keeps-tripping",
      },
    ],
  },
  {
    month: "March",
    focus: "Drainage and spring readiness",
    summary:
      "Check where rainwater is supposed to go before the wettest part of spring arrives in your region.",
    tasks: [
      {
        title: "Clear accessible gutters, downspouts, and drains",
        detail:
          "Remove debris from safely reachable drainage points and verify downspouts discharge away from the foundation. Hire qualified help for unsafe roof access.",
        scope: "If equipped",
      },
      {
        title: "Test the sump pump before storm season",
        detail:
          "Follow the pump manufacturer's test procedure and verify the discharge path is open. Consider backup power where outages and flooding can overlap.",
        scope: "If equipped",
      },
      {
        title: "Book cooling-system service before peak demand",
        detail:
          "ENERGY STAR recommends a professional pre-season cooling check in spring, before contractor schedules fill.",
        scope: "If equipped",
      },
    ],
  },
  {
    month: "April",
    focus: "Cooling equipment and exterior seals",
    summary:
      "Prepare cooling and rain-control systems without opening refrigerant, electrical, or roof systems that need qualified service.",
    tasks: [
      {
        title: "Clear debris around the outdoor HVAC unit",
        detail:
          "With the system off, remove loose leaves and visible obstructions around the unit. Keep airflow clear without bending fins or opening electrical panels.",
        scope: "If equipped",
      },
      {
        title: "Inspect exterior caulk and weatherstripping",
        detail:
          "Look for failed stationary seals around doors and windows. Preserve drainage openings and use weatherstripping, not caulk, on joints that must move.",
        scope: "Every home",
        href: "/stop-drafts-from-windows-without-replacement",
      },
      {
        title: "Check for new roof or ceiling stains after rain",
        detail:
          "Document the location and timing of any stain. Stop the water source before patching or painting the visible surface.",
        scope: "Every home",
      },
    ],
  },
  {
    month: "May",
    focus: "Plumbing leaks and outdoor water",
    summary:
      "Turn seasonal water systems back on carefully and catch small plumbing losses before they become cabinet, floor, or foundation damage.",
    tasks: [
      {
        title: "Open exterior water valves slowly and inspect",
        detail:
          "Check hose connections and the interior side of exterior faucets for leaks after winter. Stop if water appears inside a wall or basement.",
        scope: "Climate dependent",
      },
      {
        title: "Inspect a private well or septic system on its service cycle",
        detail:
          "Private wells need at least annual water testing and a spring mechanical check. Average septic systems need professional inspection at least every three years, with pumping often every three to five years.",
        scope: "If equipped",
      },
      {
        title: "Check faucets and shutoff valves for active leaks",
        detail:
          "Dry the area first, then watch the spout, handles, supply connections, and cabinet floor to separate the leak path.",
        scope: "Every home",
        href: "/fix-leaking-kitchen-faucet-guide",
      },
      {
        title: "Observe one complete toilet fill cycle",
        detail:
          "Confirm the water stops below the overflow tube and the tank does not restart on its own.",
        scope: "Every home",
        href: "/toilet-keeps-running",
      },
    ],
  },
  {
    month: "June",
    focus: "Dryer exhaust and garage fire safety",
    summary:
      "Use the start of summer to clear lint and separate heat sources from stored materials.",
    tasks: [
      {
        tool: "vent cleaning kit",
        title: "Clean and inspect the dryer exhaust path",
        detail:
          "USFA recommends cleaning dryer vent ductwork every year. Confirm the exhaust terminates outdoors and stop using the dryer if the duct is crushed, disconnected, or damaged.",
        scope: "If equipped",
        href: "/dryer-not-heating",
      },
      {
        title: "Clear combustibles from heat-producing equipment",
        detail:
          "Keep boxes, paper, fuel, and other burnable storage away from furnaces, water heaters, dryers, and similar heat sources.",
        scope: "If equipped",
      },
      {
        title: "Store portable fuel outside living areas",
        detail:
          "Use approved containers in a cool, well-ventilated location away from ignition sources. Never store gasoline in the house or basement.",
        scope: "If equipped",
      },
    ],
  },
  {
    month: "July",
    focus: "Cooling performance and food safety",
    summary:
      "Mid-summer loads make temperature and airflow problems easier to measure accurately.",
    tasks: [
      {
        tool: "appliance thermometer",
        title: "Verify refrigerator and freezer temperatures",
        detail:
          "Use appliance thermometers and check them at least weekly. Keep the refrigerator at 40°F or below and the freezer at 0°F or below.",
        scope: "Every home",
        href: "/refrigerator-not-cooling",
      },
      {
        title: "Check cooling airflow before assuming equipment failure",
        detail:
          "Inspect the filter, thermostat setting, open registers, and accessible outdoor airflow before calling a compressor or refrigerant problem.",
        scope: "If equipped",
        href: "/central-air-conditioner-not-cooling-troubleshooting-guide",
      },
      {
        title: "Look for condensate or humidity problems",
        detail:
          "Water around cooling equipment, repeated drain overflow, or indoor humidity that stays high needs diagnosis rather than repeated cleanup.",
        scope: "If equipped",
      },
    ],
  },
  {
    month: "August",
    focus: "Appliances and electrical safety",
    summary:
      "Give high-use appliance connections and household electrical products a deliberate inspection before fall routines begin.",
    tasks: [
      {
        title: "Run a six-month electrical safety check",
        detail:
          "Look for damaged cords, hot or discolored receptacles, loose plugs, overloaded power strips, and extension cords used as permanent wiring. Stop using damaged equipment.",
        scope: "Every home",
        href: "/breaker-keeps-tripping",
      },
      {
        title: "Inspect washer and dishwasher water paths",
        detail:
          "Check accessible supply and drain connections for dampness, abrasion, kinks, or movement. Follow the appliance manual before removing panels.",
        scope: "If equipped",
        href: "/washer-not-draining",
      },
      {
        title: "Clean dishwasher filters and spray paths as specified",
        detail:
          "Use the model's manual. A dirty filter, blocked spray arm, poor loading, and a drain problem require different corrections.",
        scope: "If equipped",
        href: "/why-dishwasher-not-cleaning-properly",
      },
    ],
  },
  {
    month: "September",
    focus: "Heating service and air sealing",
    summary:
      "Prepare heating equipment and the building envelope before the first sustained cold weather.",
    tasks: [
      {
        title: "Book a professional heating-system check",
        detail:
          "ENERGY STAR recommends a pre-season heating check in fall. Combustion, refrigerant, high-voltage, and venting work belong with qualified service.",
        scope: "If equipped",
      },
      {
        title: "Test carbon monoxide alarms and review placement",
        detail:
          "Use the test button, follow the manufacturer's placement instructions, and replace alarms at the specified end of life.",
        scope: "If equipped",
      },
      {
        title: "Repair verified window and door air leaks",
        detail:
          "Use weatherstripping on operable seals and caulk on appropriate stationary gaps. Do not seal intended drainage or ventilation openings.",
        scope: "Every home",
        href: "/stop-drafts-from-windows-without-replacement",
      },
    ],
  },
  {
    month: "October",
    focus: "Leaves, chimneys, and freeze preparation",
    summary:
      "Finish drainage and heating-safety work before leaves, freezing temperatures, and holiday schedules make access harder.",
    tasks: [
      {
        title: "Clear gutters and exterior drains again",
        detail:
          "Remove seasonal debris from safely accessible areas and verify water can move away from the building.",
        scope: "If equipped",
      },
      {
        title: "Have heating equipment and chimneys inspected",
        detail:
          "USFA recommends annual professional cleaning and inspection of heating equipment and chimneys.",
        scope: "If equipped",
      },
      {
        title: "Protect seasonal water systems from freezing",
        detail:
          "Follow local and manufacturer guidance for irrigation, hoses, exterior faucets, vacant properties, and exposed piping.",
        scope: "Climate dependent",
      },
    ],
  },
  {
    month: "November",
    focus: "Cooking, heating clearance, and exterior vents",
    summary:
      "Check the systems that see heavier use when meals, guests, and heating season overlap.",
    tasks: [
      {
        title: "Keep anything that can burn away from heat sources",
        detail:
          "USFA recommends at least 3 feet of clearance around fireplaces, wood stoves, radiators, and space heaters.",
        scope: "If equipped",
      },
      {
        title: "Inspect the oven before heavy cooking",
        detail:
          "Confirm the appliance is clean, stable, and operating normally. If a gas oven glows but does not heat, stop guessing and diagnose the ignition system safely.",
        scope: "If equipped",
        href: "/whirlpool-oven-igniter-glows-but-wont-heat",
      },
      {
        title: "Check accessible exterior exhaust terminations",
        detail:
          "Look for leaf, nest, snow, or debris blockage at dryer, bath, kitchen, and heating vents without entering unsafe roof areas.",
        scope: "If equipped",
      },
    ],
  },
  {
    month: "December",
    focus: "Annual records and deferred repairs",
    summary:
      "Close the year by documenting what was done, what changed, and what needs qualified help next year.",
    tasks: [
      {
        title: "Record alarm ages, filter sizes, and service dates",
        detail:
          "Keep model numbers and dates in one place so replacement intervals and recurring service do not depend on memory.",
        scope: "Every home",
      },
      {
        title: "Repeat a room-by-room water and damage scan",
        detail:
          "Recheck water stains, plumbing connections, cracked finishes, damaged seals, and changes that were easy to miss during the busier seasons.",
        scope: "Every home",
      },
      {
        title: "Create next year's repair list by risk",
        detail:
          "Put active leaks, electrical heat or arcing, combustion concerns, structural damage, and failed safety devices ahead of cosmetic projects.",
        scope: "Every home",
      },
    ],
  },
];

export const homeMaintenanceFaq = [
  {
    question: "Where can I get a free home maintenance checklist by month as a PDF?",
    answer:
      "Choose Download free PDF at the top of this page. January through June fit on the first page and July through December on the second. Both pages include a monthly tracker and room for repair notes. No email or account is required.",
  },
  {
    question: "What belongs on a spring home maintenance checklist?",
    answer:
      "Start with drainage. Check accessible downspouts and drains, test the sump pump according to its manual if you have one, and look for new ceiling stains after rain. Book cooling service ahead of hot weather. Check outdoor faucets for leaks when freezing weather has passed.",
  },
  {
    question: "How do I turn this into an annual home maintenance schedule?",
    answer:
      "Put recurring checks on the same day each month. Add service dates from your equipment manuals, then move the seasonal tasks to match your weather. In December, review unresolved repairs and carry their dates and locations into next year’s log.",
  },
  {
    question: "What home maintenance should be done every month?",
    answer:
      "Test smoke and carbon monoxide alarms, look for leaks and check the HVAC filter during heavy use. Follow the monthly test procedure for GFCI outlets and garage door reversal if equipped. Clean the dryer lint filter before every load.",
  },
  {
    question: "Does every task apply to every home?",
    answer:
      "No. Equipment, climate, building type, lease terms, and manufacturer instructions change the schedule. Tasks are labeled Every home, If equipped, or Climate dependent so you can remove what does not apply.",
  },
  {
    question: "Should the checklist replace an owner's manual or local code?",
    answer:
      "No. The appliance or equipment manual, local code, lease requirements, and qualified professional guidance take priority. This checklist is a planning cadence, not a substitute for model-specific maintenance.",
  },
  {
    question: "Can renters use this checklist?",
    answer:
      "Yes. Renters can perform permitted observation and routine care, test alarms where allowed, and report leaks, electrical symptoms, blocked ventilation, or failed equipment promptly. The lease and property manager determine who performs repairs and scheduled service.",
  },
  {
    question: "How do I print the monthly home maintenance checklist?",
    answer:
      "For a two-page tracker, open the free PDF and print both pages. For all task details, use Print or save as PDF at the top of the guide.",
  },
];

export const homeMaintenanceSources = [
  {
    label: "UGI Utilities: Gas leak response",
    url: "https://www.ugi.com/natural-gas-safety/leak-detection/",
    supports: "Leaving the area immediately and calling for help from a safe location.",
  },
  {
    label: "American Red Cross: Carbon monoxide poisoning",
    url: "https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/carbon-monoxide-poisoning.html",
    supports: "Getting everyone outside and calling 911 if a carbon monoxide alarm sounds.",
  },
  {
    label: "Electrical Safety Foundation International: GFCI outlets",
    url: "https://www.esfi.org/how-to-use-gfcis/",
    supports: "Testing ground fault circuit interrupters monthly.",
  },
  {
    label: "U.S. Fire Administration: Smoke alarms",
    url: "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/",
    supports: "Monthly alarm testing and smoke-alarm replacement guidance.",
  },
  {
    label: "U.S. Fire Administration: Carbon monoxide alarm testing",
    url: "https://www.usfa.fema.gov/gallery/pictographs/pictograph30.html",
    supports: "Monthly carbon monoxide alarm testing.",
  },
  {
    label: "ENERGY STAR: Heating and cooling maintenance checklist",
    url: "https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist",
    supports:
      "Monthly filter checks and professional cooling service in spring and heating service in fall.",
  },
  {
    label: "ENERGY STAR: Clean heating and cooling",
    url: "https://www.energystar.gov/products/energy_star_home_upgrade/clean_heating_cooling",
    supports: "Keeping indoor and outdoor HVAC units clear of debris.",
  },
  {
    label: "U.S. EPA: Mold, moisture, and your home",
    url: "https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home",
    supports: "Moisture-source control, ventilation, and condensation prevention.",
  },
  {
    label: "U.S. EPA: Main ways to control moisture",
    url: "https://www.epa.gov/mold/what-are-main-ways-control-moisture-your-home",
    supports: "Bathroom and kitchen exhaust, outdoor dryer venting, and leak control.",
  },
  {
    label: "American Red Cross: Preparing for flooding",
    url: "https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/hurricane.html",
    supports: "Clearing drains and gutters and considering sump-pump backup.",
  },
  {
    label: "U.S. Fire Administration: Basement and garage fire safety",
    url: "https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/basement-and-garage/",
    supports: "Every-load lint-filter cleaning and annual dryer-vent cleaning.",
  },
  {
    label: "U.S. Fire Administration: Heating fire safety",
    url: "https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/heating/",
    supports: "Annual professional chimney inspection and heat-source clearance.",
  },
  {
    label: "U.S. Consumer Product Safety Commission: Home electrical safety checklist",
    url: "https://www.cpsc.gov/s3fs-public/513.pdf",
    supports: "A room-by-room electrical-product review every six months.",
  },
  {
    label: "U.S. Consumer Product Safety Commission: Carbon monoxide alarms",
    url: "https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center/CO-Alarms",
    supports: "Monthly carbon monoxide alarm tests and manufacturer-led placement and replacement.",
  },
  {
    label: "U.S. Consumer Product Safety Commission: Automatic garage-door openers",
    url: "https://www.cpsc.gov/Newsroom/News-Releases/1993/Safety-Commission-Publishes-Final-Rules-For-Automatic-Garage-Door-Openers",
    supports: "Monthly testing of the automatic reversal feature.",
  },
  {
    label: "U.S. EPA: Radon",
    url: "https://www.epa.gov/radon",
    supports: "Testing every home because measurement is the only way to know the radon level.",
  },
  {
    label: "U.S. EPA WaterSense: Home maintenance",
    url: "https://www.epa.gov/watersense/home-maintenance",
    supports: "Regular leak checks, annual water-heater service, and seasonal irrigation care.",
  },
  {
    label: "CDC: Private well-water testing",
    url: "https://www.cdc.gov/drinking-water/safety/guidelines-for-testing-well-water.html",
    supports: "A spring mechanical check and at least annual private-well water testing.",
  },
  {
    label: "U.S. EPA: Septic-system care",
    url: "https://www.epa.gov/septic/how-care-your-septic-system",
    supports: "Typical professional inspection and pumping intervals for average septic systems.",
  },
  {
    label: "U.S. Department of Energy: Insulation and air sealing",
    url: "https://www.energy.gov/cmei/buildings/articles/energy-efficient-home-improvement-credit-insulation-and-air-sealing",
    supports: "Caulk for stationary cracks and weatherstripping for moving components.",
  },
  {
    label: "CDC: Preventing food poisoning",
    url: "https://www.cdc.gov/food-safety/prevention/index.html",
    supports: "Refrigerator and freezer temperature targets.",
  },
  {
    label: "U.S. Food and Drug Administration: Safe food storage",
    url: "https://www.fda.gov/consumers/consumer-updates/are-you-storing-food-safely",
    supports: "Using appliance thermometers and checking refrigerator and freezer temperatures at least weekly.",
  },
  {
    label: "U.S. Consumer Product Safety Commission: Fuel-container safety",
    url: "https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Fuel-Container-Gasoline-and-Other-Liquid-Fuel-Safety",
    supports: "Safe portable-fuel storage away from living areas and ignition sources.",
  },
];
