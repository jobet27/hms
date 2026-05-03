import { LightningElement, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import CONTACT_OBJECT from '@salesforce/schema/Contact';
import DEPT_FIELD from '@salesforce/schema/Contact.Hospital_Department__c';
import SPECIALIZATION_FIELD from '@salesforce/schema/Contact.Specialization__c';
import SHIFT_FIELD from '@salesforce/schema/Contact.Shift_Timing__c';
import createContactRecord from '@salesforce/apex/HMSContactController.createContactRecord';

export default class CreateMedicalStaff extends LightningElement {
    @track currentStep = '1';
    @track isModalOpen = false;
    @track isLoading = false;

    // Form Data
    @track formData = {
        FirstName: '',
        LastName: '',
        Email: '',
        Phone: '',
        Birthdate: '',
        GenderIdentity: '',
        Staff_ID__c: '',
        Title: '',
        Specialization__c: '',
        Qualification__c: '',
        License_Number__c: '',
        Hospital_Department__c: '',
        Years_of_Experience__c: '',
        Joining_Date__c: '',
        Shift_Timing__c: '',
        Available_Days__c: '',
        Contract_Type__c: '',
        Consultation_Fee__c: '',
        Biography__c: ''
    };

    recordTypeId;
    @track deptOptions = [];
    @track specOptions = [];
    @track shiftOptions = [];

    @wire(getObjectInfo, { objectApiName: CONTACT_OBJECT })
    objectInfo({ error, data }) {
        if (data) {
            const rtis = data.recordTypeInfos;
            this.recordTypeId = Object.keys(rtis).find(rti => rtis[rti].name === 'Medical Staff');
        } else if (error) {
            console.error('Error fetching object info', error);
        }
    }

    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: DEPT_FIELD })
    wiredDept({ error, data }) {
        if (data) this.deptOptions = data.values;
    }

    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: SPECIALIZATION_FIELD })
    wiredSpec({ error, data }) {
        if (data) this.specOptions = data.values;
    }

    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: SHIFT_FIELD })
    wiredShift({ error, data }) {
        if (data) this.shiftOptions = data.values;
    }

    handleInputChange(event) {
        const field = event.target.dataset.field || event.target.name;
        this.formData[field] = event.target.value;
    }

    handleNext() {
        if (this.validateFields()) {
            if (this.currentStep === '1') this.currentStep = '2';
            else if (this.currentStep === '2') this.currentStep = '3';
        } else {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Missing Information',
                    message: 'Please fill in all required fields before proceeding.',
                    variant: 'warning'
                })
            );
        }
    }

    validateFields() {
        const currentStepDiv = this.template.querySelector(`div[data-step="${this.currentStep}"]`);
        if (!currentStepDiv) return true;

        const allValid = [
            ...currentStepDiv.querySelectorAll('lightning-input, lightning-combobox, lightning-textarea'),
        ].reduce((validSoFar, inputCmp) => {
            inputCmp.reportValidity();
            return validSoFar && inputCmp.checkValidity();
        }, true);
        return allValid;
    }

    handlePrev() {
        if (this.currentStep === '2') this.currentStep = '1';
        else if (this.currentStep === '3') this.currentStep = '2';
    }

    handleReview() {
        if (this.validateFields()) {
            this.isModalOpen = true;
        } else {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Missing Information',
                    message: 'Please fill in all required fields before reviewing.',
                    variant: 'warning'
                })
            );
        }
    }

    handleCloseModal() {
        this.isModalOpen = false;
    }

    handleSubmit() {
        this.isLoading = true;
        this.isModalOpen = false;

        const contactObj = { ...this.formData, sobjectType: 'Contact' };
        contactObj.RecordTypeId = this.recordTypeId;

        createContactRecord({ contactObj })
            .then(() => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Medical Staff record created successfully',
                        variant: 'success'
                    })
                );
                this.resetForm();
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error creating record',
                        message: error.body.message,
                        variant: 'error'
                    })
                );
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    resetForm() {
        this.currentStep = '1';
        this.formData = {
            FirstName: '', LastName: '', Email: '', Phone: '', Birthdate: '',
            GenderIdentity: '', Staff_ID__c: '', Title: '', Specialization__c: '',
            Qualification__c: '', License_Number__c: '', Hospital_Department__c: '',
            Years_of_Experience__c: '', Joining_Date__c: '', Shift_Timing__c: '',
            Available_Days__c: '', Contract_Type__c: '', Consultation_Fee__c: '',
            Biography__c: ''
        };
    }

    get isStep1() { return this.currentStep === '1'; }
    get isStep2() { return this.currentStep === '2'; }
    get isStep3() { return this.currentStep === '3'; }
    
    get step1Class() { return this.isStep1 ? 'slds-show' : 'slds-hide'; }
    get step2Class() { return this.isStep2 ? 'slds-show' : 'slds-hide'; }
    get step3Class() { return this.isStep3 ? 'slds-show' : 'slds-hide'; }
}