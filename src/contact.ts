export const fields = ['parent','email','phone','learner','grade','subject','message'] as const;
export function validate(data:Record<string,unknown>):string|null {
 for(const field of fields){if(typeof data[field]!=='string'||!String(data[field]).trim())return 'Please complete all required fields.';}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email))||String(data.email).length>254)return 'Please enter a valid email address.';
 if(!/^Grade [1-7]$/.test(String(data.grade)))return 'Please select Grade 1 to Grade 7.';
 if(String(data.message).trim().length<10||String(data.message).length>4000)return 'Please enter a message between 10 and 4,000 characters.';
 if(['parent','phone','learner'].some(k=>String(data[k]).length>120)||String(data.subject).length>160)return 'One or more fields are too long.';
 if(!/^[+\d\s().-]{6,40}$/.test(String(data.phone)))return 'Please enter a valid phone number.';
 if(data.consent!=='on')return 'Please agree to the use of your details to respond to this enquiry.';
 return null;
}
