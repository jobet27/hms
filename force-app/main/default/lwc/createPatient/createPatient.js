import { LightningElement, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import CONTACT_OBJECT from '@salesforce/schema/Contact';
import BLOOD_FIELD from '@salesforce/schema/Contact.Blood_Group__c';
import STATUS_FIELD from '@salesforce/schema/Contact.Patient_Status__c';
import createContactRecord from '@salesforce/apex/HMSContactController.createContactRecord';

export default class CreatePatient extends LightningElement {
    @track currentStep = '1';
    @track isModalOpen = false;
    @track isLoading = false;

    // Patient Form Data
    @track formData = {
        FirstName: '',
        LastName: '',
        Email: '',
        Phone: '',
        Birthdate: '',
        GenderIdentity: '',
        Blood_Group__c: '',
        Height_cm__c: '',
        Weight_kg__c: '',
        Allergies_Detail__c: '',
        Medical_History__c: '',
        Current_Medications__c: '',
        Insurance_Provider__c: '',
        Emergency_Contact_Name__c: '',
        Emergency_Contact_Phone__c: '',
        Patient_Status__c: 'Active'
    };

    recordTypeId;
    @track bloodOptions = [];
    @track statusOptions = [];

    @wire(getObjectInfo, { objectApiName: CONTACT_OBJECT })
    objectInfo({ error, data }) {
        if (data) {
            const rtis = data.recordTypeInfos;
            this.recordTypeId = Object.keys(rtis).find(rti => rtis[rti].name === 'Patient');
        } else if (error) {
            console.error('Error fetching object info', error);
        }
    }

    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: BLOOD_FIELD })
    wiredBlood({ error, data }) {
        if (data) this.bloodOptions = data.values;
    }

    @wire(getPicklistValues, { recordTypeId: '$recordTypeId', fieldApiName: STATUS_FIELD })
    wiredStatus({ error, data }) {
        if (data) this.statusOptions = data.values;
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

    handlePrev() {
        if (this.currentStep === '2') this.currentStep = '1';
        else if (this.currentStep === '3') this.currentStep = '2';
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
                        message: 'Patient record created successfully',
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
            GenderIdentity: '', Blood_Group__c: '', Height_cm__c: '', Weight_kg__c: '',
            Allergies_Detail__c: '', Medical_History__c: '', Current_Medications__c: '',
            Insurance_Provider__c: '', Emergency_Contact_Name__c: '', Emergency_Contact_Phone__c: '',
            Patient_Status__c: 'Active'
        };
    }

    get isStep1() { return this.currentStep === '1'; }
    get isStep2() { return this.currentStep === '2'; }
    get isStep3() { return this.currentStep === '3'; }
    
    get step1Class() { return this.isStep1 ? 'slds-show' : 'slds-hide'; }
    get step2Class() { return this.isStep2 ? 'slds-show' : 'slds-hide'; }
    get step3Class() { return this.isStep3 ? 'slds-show' : 'slds-hide'; }
}
