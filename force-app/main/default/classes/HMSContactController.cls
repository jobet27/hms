public with sharing class HMSContactController {
    
    @AuraEnabled
    public static Contact createContactRecord(Contact contactObj) {
        try {
            insert contactObj;
            return contactObj;
        } catch (Exception e) {
            throw new AuraHandledException('Error creating contact: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static Map<String, Id> getContactRecordTypeIds() {
        Map<String, Id> recordTypeMap = new Map<String, Id>();
        for(RecordTypeInfo rti : Contact.SObjectType.getDescribe().getRecordTypeInfos()) {
            if(rti.getName() != 'Master' && rti.isAvailable()) {
                recordTypeMap.put(rti.getName(), rti.getRecordTypeId());
            }
        }
        return recordTypeMap;
    }
}
