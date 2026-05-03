import { LightningElement, track } from 'lwc';

export default class CreateContactRecord extends LightningElement {
    @track selectedType = ''; // 'Patient' or 'Medical'
    @track isSelectionMade = false;

    get options() {
        return [
            { label: 'Patient', value: 'Patient', description: 'Register a new patient for the hospital.', icon: 'standard:client' },
            { label: 'Medical Staff', value: 'Medical', description: 'Onboard a new doctor or healthcare professional.', icon: 'standard:contact' }
        ];
    }

    handleTypeSelect(event) {
        this.selectedType = event.currentTarget.dataset.value;
    }

    handleProceed() {
        if (this.selectedType) {
            this.isSelectionMade = true;
        }
    }

    handleBack() {
        this.isSelectionMade = false;
        this.selectedType = '';
    }

    get isPatient() {
        return this.selectedType === 'Patient';
    }

    get isMedical() {
        return this.selectedType === 'Medical';
    }

    get patientCardClass() {
        return `selection-card ${this.selectedType === 'Patient' ? 'selected' : ''}`;
    }

    get medicalCardClass() {
        return `selection-card ${this.selectedType === 'Medical' ? 'selected' : ''}`;
    }
    get isProceedDisabled() {
        return this.selectedType === '';
    }
}