// Each destination has an official starting point and examples for the routes advertised.
(() => {
  const ca = 'https://www.canada.ca/en/immigration-refugees-citizenship/services/';
  const au = 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/';
  const de = 'https://www.make-it-in-germany.com/en/visa-recognition/';
  const us = 'https://travel.state.gov/content/travel/en/us-visas/';
  const eu = 'https://home-affairs.ec.europa.eu/policies/';
  const schengen = ['Schengen short stay', 'Apply through the main destination. Explain your itinerary and show how you will pay for the stay and return home.', 'Travel medical insurance, accommodation, travel reservations, bank statements and evidence of employment or study.', eu+'schengen/schengen-visas/applying-schengen-visa_en'];
  const destinations = {
    UK: {
      url:'https://www.gov.uk/browse/visas-immigration',
      Work:['Skilled Worker','Check that the job and salary qualify and the employer is an approved sponsor. Check the English requirement.', 'Certificate of Sponsorship reference, job title, occupation code, salary and employer details, English evidence and any required savings, TB or police certificates.', 'https://www.gov.uk/skilled-worker-visa/documents-you-must-provide'],
      Tourism:['Standard Visitor','Show a permitted purpose, sufficient funds and plans to leave at the end of the visit.', 'Trip dates and costs, income and bank records, employer or student letter and host or sponsor evidence if someone is supporting you.', 'https://www.gov.uk/standard-visitor']
    },
    Canada:{
      url:ca+'immigrate-canada.html',
      Tourism:['Visitor visa','Show that you can fund the visit and will leave Canada on time.', 'Itinerary, bank history, employment or family ties and an invitation if visiting someone.', ca+'visit-canada/eligibility.html'],
      Study:['Study permit','Check your school is a designated learning institution and demonstrate funding for tuition, living costs and travel.', 'Acceptance letter, proof of funds and provincial or territorial attestation unless exempt. Check Quebec requirements separately.',ca+'study-canada/study-permit/get-documents.html'],
      Permanent:['Express Entry','Check eligibility under a participating program. A profile alone is not an invitation to apply.', 'Approved language results, job reference letters, educational credential assessment where applicable, and settlement funds if required. Check police and medical instructions.',ca+'immigrate-canada/express-entry.html'],
      Family:['Family sponsorship','For permanent sponsorship, check the sponsor’s status and eligible relationship. Accompanying a temporary resident follows separate rules.', 'Sponsor status, relationship history, marriage or birth records, sponsor forms and required civil documents.',ca+'immigrate-canada/family-sponsorship/spouse-partner-children/who-you-can-sponsor.html']
    },
    Australia:{
      url:au+'visa-listing',
      Tourism:['Visitor visa · subclass 600','Choose the appropriate stream and show that the stay is temporary and affordable.', 'Travel plan, savings or sponsor evidence, leave approval, home ties and invitation if relevant.', 'https://immi.homeaffairs.gov.au/visa-subsite/pages/visit/600-visitor-landing.aspx'],
      Study:['Student visa · subclass 500','Meet the Genuine Student requirement and check the course, insurance, English and financial conditions.', 'Confirmation of Enrolment, study history, Genuine Student evidence, overseas student health cover unless exempt, and financial and English records as requested.',au+'visa-listing/student-500'],
      Permanent:['Skilled Independent · points stream','Check eligible occupation, age, English and points before lodging an expression of interest. An invitation is required.', 'Skills assessment, English test, employment and qualification evidence, invitation and documents supporting points claimed.',au+'visa-listing/skilled-independent-189'],
      Family:['Accompanying family','Check whether the main visa permits family members or subsequent entrants and whether dependency rules apply.', 'Primary applicant’s visa or application details, relationship records, dependency evidence and parental consent where needed.', 'https://immi.homeaffairs.gov.au/form-listing/forms/1496i.pdf']
    },
    US:{
      url:us+'visa-information-resources/all-visa-categories.html',
      Tourism:['Visitor · B-2 or B-1/B-2','Show a temporary visit, ability to cover expenses and reasons to return. Visitor status does not allow employment.', 'DS-160 confirmation, fee receipt where applicable, photo if needed, travel plans and evidence of income and ties.',us+'tourism-visit/visitor.html'],
      Work:['Temporary worker','Identify the employment category. Many temporary categories need an approved employer petition before the visa application.', 'DS-160 confirmation, petition receipt number where applicable, employer letter, role details, qualifications and category-specific forms.',us+'employment/temporary-worker-visas.html']
    },
    Germany:{
      url:'https://india.diplo.de/in-en',
      Tourism:schengen,
      Work:['Opportunity Card','For a job search, check the recognised qualification route or the points route. Demonstrate sufficient means of support.', 'Qualification and recognition records, financial evidence, health insurance and, for the points route, language certificates and proof of points claimed.',de+'opportunity-card/job-search'],
      Study:['Study visa','Confirm admission, financing and the language requirements of your programme.', 'University admission, academic records, proof of living expenses, insurance and any required language and APS certificates.',de+'visa-types/studying'],
      Family:['Family reunion','Check the sponsor’s residence status and the rules for spouses or children. Language exemptions depend on the route.', 'Marriage or birth certificates, sponsor passport and residence documents, address evidence and any required German language certificate.']
    },
    Dubai:{
      url:'https://u.ae/en/information-and-services/visa-and-emirates-id',
      Tourism:['UAE tourist visa','Check entry eligibility first. Where a visa is needed, confirm the authorised provider, such as an airline or travel agency.', 'Passport copy, photo, onward or return travel, stay details and any insurance or sponsor evidence requested.', 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/tourist-visa'],
      Work:['UAE employment','For standard employment, verify the job offer and employer-led work permit process. A tourist visa does not permit work.', 'Official offer, passport copy, photo, attested qualifications or professional licence if required, and medical fitness records at the residence stage.', 'https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/tips-to-avoid-labour-and-visa-fraud']
    },
    Japan:{
      url:'https://www.mofa.go.jp/j_info/visit/visa/',
      Tourism:['Temporary visitor','Check the filing process for your place of residence and show a short tourism itinerary and funding.', 'Daily schedule, flight and accommodation plans, bank or income evidence, and sponsor documents if applicable.', 'https://www.mofa.go.jp/j_info/visit/visa/visaonline.html'],
      Work:['Working visa','Match the job duties to a permitted residence status. Ask the organisation in Japan about a Certificate of Eligibility.', 'Certificate of Eligibility when issued, employment terms, education and experience records, and any category-specific evidence.']
    },
    Europe:{
      url:eu+'migration-and-asylum/eu-immigration-portal_en',
      Tourism:schengen,
      Work:['National employment permit','Choose the country first. A Schengen visit visa does not provide general permission to work. Check national rules for the employer and applicant.', 'Contract or job offer, employer authorisation if required, qualifications, professional recognition and any national visa or residence forms.']
    }
  };
  const basics = {
    Tourism:['Explain your temporary trip and how you will fund it.', 'Itinerary, accommodation, funds, return plans and invitation if applicable.'],
    Work:['Check the role, sponsorship and right to work under the chosen route.', 'Employment offer where required, CV, qualifications and experience letters.'],
    Study:['Check institution eligibility, course admission, finances and language requirements.', 'Admission letter, transcripts, tuition and living funds, and any language or insurance evidence.'],
    Permanent:['Identify the immigration programme and check its selection criteria.', 'Civil records, work history, qualifications, language results and any required settlement, police and health evidence.'],
    Family:['Visiting relatives and joining a resident are different routes. Check the host or sponsor’s status.', 'Invitation for a visit, relationship documents, host status and financial support records where applicable.'],
    Business:['Check that planned meetings or conferences are permitted. Investment and company formation may require a separate visa.', 'Invitation, agenda, employer or business registration evidence, funding and travel plans.'],
    Other:['Identify the specific visa category with the destination authority before applying.', 'Evidence of your purpose, financial support and any sponsor or host details.']
  };
  const form = document.querySelector('#lead-form');
  if (!form) return;
  const box = document.createElement('section');
  box.className = 'visa-guide';
  box.setAttribute('aria-live','polite');
  form.after(box);
  function add(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    box.append(el);
    return el;
  }
  function update() {
    const country = form.elements.country.value;
    const reason = form.elements.reason.value;
    const key = reason.split(' ')[0];
    const dest = destinations[country];
    const route = dest?.[key];
    box.replaceChildren();
    add('h3',[country,route?.[0] || reason || 'Visa checklist'].filter(Boolean).join(' · '));
    if (!country || !reason) add('p', !country ? 'Choose a destination to see its official guidance.' : 'Choose your reason for travel to narrow this checklist.');
    const [criteria,documents] = route ? route.slice(1) : basics[key] || basics.Other;
    if (reason && !route) add('small','General guidance for this purpose. Check whether a suitable route is available.');
    add('h4','Eligibility');
    add('p',criteria);
    add('h4','Documents to prepare');
    const list=add('ul','');
    for (const text of ['Valid passport, application form and photos in the required format.',documents,'Check local instructions for fees, translations, biometrics and appointments.']) {
      const li=document.createElement('li');
      li.textContent=text;
      list.append(li);
    }
    if (dest) {
      const link=add('a','Check official guidance ↗');
      link.href=route?.[3] || dest.url;
      link.target='_blank';
      link.rel='noopener noreferrer';
    }
    add('small','Requirements vary by nationality, residence and route. Only the authority can approve a visa. Never enter passport or banking details in this form.');
  }
  form.addEventListener('change',update);
  form.addEventListener('visa:change',update);
  update();
})();
