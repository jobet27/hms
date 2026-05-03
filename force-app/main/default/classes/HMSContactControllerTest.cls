@IsTest
public class HMSContactControllerTest {
    
    @TestSetup
    static void setup() {
        // Query for a profile
        Profile p = [SELECT Id FROM Profile WHERE Name='Standard User' LIMIT 1];
        
        // Create a test user
        User u = new User(
            Alias = 'hmsuser',
            Email = 'hmsuser@testorg.com',
            EmailEncodingKey = 'UTF-8',
            LastName = 'Testing',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_US',
            ProfileId = p.Id,
            TimeZoneSidKey = 'America/Los_Angeles',
            UserName = 'hmsuser' + DateTime.now().getTime() + '@testorg.com'
        );
        insert u;
    }

    @IsTest
    static void testCreateContactRecordSuccess() {
        User u = [SELECT Id FROM User WHERE Alias='hmsuser' LIMIT 1];
        Id patientRecordTypeId = Schema.SObjectType.Contact.getRecordTypeInfosByName().get('Patient').getRecordTypeId();
        
        System.runAs(u) {
            Contact testContact = new Contact(
                FirstName = 'John',
                LastName = 'Doe',
                Email = 'john.doe@test.com',
                RecordTypeId = patientRecordTypeId
            );
            
            Test.startTest();
            Contact result = HMSContactController.createContactRecord(testContact);
            Test.stopTest();
            
            System.assert(result.Id != null, 'Contact ID should not be null');
            System.assertEquals('John', result.FirstName, 'First name should match');
            System.assertEquals('Doe', result.LastName, 'Last name should match');
        }
    }
    
    @IsTest
    static void testCreateContactRecordError() {
        User u = [SELECT Id FROM User WHERE Alias='hmsuser' LIMIT 1];
        Contact invalidContact = new Contact(FirstName = 'Invalid');
        
        System.runAs(u) {
            Test.startTest();
            try {
                HMSContactController.createContactRecord(invalidContact);
                System.assert(false, 'Expected AuraHandledException was not thrown');
            } catch (Exception e) {
                System.assert(e instanceof AuraHandledException, 'Should throw AuraHandledException');
            }
            Test.stopTest();
        }
    }
    
    @IsTest
    static void testGetContactRecordTypeIds() {
        User u = [SELECT Id FROM User WHERE Alias='hmsuser' LIMIT 1];
        
        System.runAs(u) {
            Test.startTest();
            Map<String, Id> recordTypeMap = HMSContactController.getContactRecordTypeIds();
            Test.stopTest();
            
            System.assertNotEquals(null, recordTypeMap, 'Record type map should not be null');
            System.assert(recordTypeMap.containsKey('Patient'), 'Map should contain Patient record type');
        }
    }
}
