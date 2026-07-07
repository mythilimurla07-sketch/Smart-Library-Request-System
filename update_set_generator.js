/* ==========================================================================
   ServiceNow Update Set Generator (update_set_generator.js)
   Compiles and downloads standard sys_remote_update_set.xml payloads
   ========================================================================== */

function compileUpdateSetXml() {
  const currentDateStr = new Date().toISOString().replace('T', ' ').substr(0, 19);
  
  // Clean representation of ServiceNow Update Set XML file
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<unload unload_date="${currentDateStr}">
  <sys_remote_update_set action="INSERT_OR_UPDATE">
    <application display_value="Global">global</application>
    <description>Smart Library Request Workflow Portal widgets, database schemas, rules and flows.</description>
    <name>Smart Library Request Workflow - Portals &amp; Configurations</name>
    <release_date/>
    <state>loaded</state>
    <sys_class_name>sys_remote_update_set</sys_class_name>
    <sys_created_by>admin</sys_created_by>
    <sys_created_on>${currentDateStr}</sys_created_on>
    <sys_id>9bfca100c3b01110bf554191d8402855</sys_id>
    <sys_mod_count>0</sys_mod_count>
    <sys_updated_by>admin</sys_updated_by>
    <sys_updated_on>${currentDateStr}</sys_updated_on>
    <update_set display_value="Smart Library Request Workflow">67bca100c3b01110bf554191d840281e</update_set>
    <update_source display_value="Local Instance">https://dev125432.service-now.com</update_source>
  </sys_remote_update_set>

  <!-- Update XML 1: Table Definition - x_slrw_book -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_db_object_x_slrw_book</name>
    <payload><![CDATA[<record_update table="sys_db_object">
  <sys_db_object action="INSERT_OR_UPDATE">
    <access>public</access>
    <actions_access>true</actions_access>
    <alter_access>true</alter_access>
    <client_scripts_access>true</client_scripts_access>
    <create_access>true</create_access>
    <delete_access>true</delete_access>
    <is_extendable>false</is_extendable>
    <label>Library Book Inventory</label>
    <name>x_slrw_book</name>
    <read_access>true</read_access>
    <sys_class_name>sys_db_object</sys_class_name>
    <sys_id>af3ea100c3b01110bf554191d84028bb</sys_id>
    <sys_name>Library Book Inventory</sys_name>
    <update_access>true</update_access>
  </sys_db_object>
</record_update>]]></payload>
    <target_name>x_slrw_book</target_name>
    <type>Table</type>
    <update_set display_value="Smart Library Request Workflow">9bfca100c3b01110bf554191d8402855</update_set>
  </sys_update_xml>

  <!-- Update XML 2: Table Definition - x_slrw_request -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_db_object_x_slrw_request</name>
    <payload><![CDATA[<record_update table="sys_db_object">
  <sys_db_object action="INSERT_OR_UPDATE">
    <access>public</access>
    <actions_access>true</actions_access>
    <alter_access>true</alter_access>
    <client_scripts_access>true</client_scripts_access>
    <create_access>true</create_access>
    <delete_access>true</delete_access>
    <is_extendable>false</is_extendable>
    <label>Book Borrowing Request</label>
    <name>x_slrw_request</name>
    <read_access>true</read_access>
    <sys_class_name>sys_db_object</sys_class_name>
    <sys_id>6b7fa100c3b01110bf554191d84028ab</sys_id>
    <sys_name>Book Borrowing Request</sys_name>
    <update_access>true</update_access>
  </sys_db_object>
</record_update>]]></payload>
    <target_name>x_slrw_request</target_name>
    <type>Table</type>
    <update_set display_value="Smart Library Request Workflow">9bfca100c3b01110bf554191d8402855</update_set>
  </sys_update_xml>

  <!-- Update XML 3: Dictionary Entry - status choice on x_slrw_request -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_dictionary_x_slrw_request_status</name>
    <payload><![CDATA[<record_update table="sys_dictionary">
  <sys_dictionary action="INSERT_OR_UPDATE" element="status" table="x_slrw_request">
    <active>true</active>
    <choice>3</choice>
    <choice_field/>
    <choice_table/>
    <column_label>Request Status</column_label>
    <default_value>requested</default_value>
    <element>status</element>
    <mandatory>true</mandatory>
    <max_length>40</max_length>
    <name>x_slrw_request</name>
    <read_only>false</read_only>
    <sys_class_name>sys_dictionary</sys_class_name>
    <sys_id>bfbfa100c3b01110bf554191d84028f1</sys_id>
    <type display_value="Choice">choice</type>
  </sys_dictionary>
</record_update>]]></payload>
    <target_name>x_slrw_request.status</target_name>
    <type>Dictionary</type>
    <update_set display_value="Smart Library Request Workflow">9bfca100c3b01110bf554191d8402855</update_set>
  </sys_update_xml>

  <!-- Update XML 4: Choice List options for request status -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_choice_x_slrw_request_status</name>
    <payload><![CDATA[<record_update table="sys_choice">
  <sys_choice action="INSERT_OR_UPDATE" field="status" table="x_slrw_request" language="en">
    <sys_choice_set action="INSERT_OR_UPDATE">
      <element>status</element>
      <name>x_slrw_request</name>
      <sys_class_name>sys_choice_set</sys_class_name>
      <sys_id>6fbfd100c3b01110bf554191d84028a9</sys_id>
    </sys_choice_set>
    <sys_choice action="INSERT_OR_UPDATE">
      <dependent_value/>
      <hint/>
      <inactive>false</inactive>
      <label>Requested</label>
      <language>en</language>
      <name>x_slrw_request</name>
      <sequence>0</sequence>
      <sys_created_by>admin</sys_created_by>
      <value>requested</value>
    </sys_choice>
    <sys_choice action="INSERT_OR_UPDATE">
      <dependent_value/>
      <hint/>
      <inactive>false</inactive>
      <label>Approved</label>
      <language>en</language>
      <name>x_slrw_request</name>
      <sequence>1</sequence>
      <sys_created_by>admin</sys_created_by>
      <value>approved</value>
    </sys_choice>
    <sys_choice action="INSERT_OR_UPDATE">
      <dependent_value/>
      <hint/>
      <inactive>false</inactive>
      <label>Rejected</label>
      <language>en</language>
      <name>x_slrw_request</name>
      <sequence>2</sequence>
      <sys_created_by>admin</sys_created_by>
      <value>rejected</value>
    </sys_choice>
    <sys_choice action="INSERT_OR_UPDATE">
      <dependent_value/>
      <hint/>
      <inactive>false</inactive>
      <label>Returned</label>
      <language>en</language>
      <name>x_slrw_request</name>
      <sequence>3</sequence>
      <sys_created_by>admin</sys_created_by>
      <value>returned</value>
    </sys_choice>
    <sys_choice action="INSERT_OR_UPDATE">
      <dependent_value/>
      <hint/>
      <inactive>false</inactive>
      <label>Cancelled</label>
      <language>en</language>
      <name>x_slrw_request</name>
      <sequence>4</sequence>
      <sys_created_by>admin</sys_created_by>
      <value>cancelled</value>
    </sys_choice>
  </sys_choice>
</record_update>]]></payload>
    <target_name>x_slrw_request.status</target_name>
    <type>Choice List</type>
    <update_set display_value="Smart Library Request Workflow">9bfca100c3b01110bf554191d8402855</update_set>
  </sys_update_xml>

  <!-- Update XML 5: Service Portal Widget - widget-slrw-request -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sp_widget_64af1040c3b01110bf554191d84028ee</name>
    <payload><![CDATA[<record_update table="sp_widget">
  <sp_widget action="INSERT_OR_UPDATE">
    <client_script><![CDATA[
function WidgetController($scope, spUtil) {
  var c = this;
  c.selectBook = function(id) {
    c.data.selectedBook = id;
    c.server.update();
  };
  c.submitRequest = function() {
    c.server.get({
      action: 'create_request',
      book: c.data.selectedBook,
      duration: c.data.borrowDuration,
      purpose: c.data.purpose
    }).then(function(r) {
      if (r.data.success) {
        spUtil.addInfoMessage("Borrow request submitted: " + r.data.number);
      } else {
        spUtil.addErrorMessage(r.data.message);
      }
    });
  };
}
]]]]><![CDATA[></client_script>
    <controller_as>c</controller_as>
    <css>
      .book-card { border: 1px solid #ddd; padding: 12px; margin-bottom: 8px; cursor: pointer; }
      .book-card.selected { border-color: #2563eb; background-color: #f0f5ff; }
      .in-stock { color: #10b981; }
      .out-stock { color: #ef4444; }
    </css>
    <data_table>sp_instance</data_table>
    <demo_data/>
    <description>Custom Book Request Widget for Smart Library Workflow.</description>
    <docs/>
    <field_list/>
    <has_preview>true</has_preview>
    <id>widget-slrw-request</id>
    <internal>false</internal>
    <link><![CDATA[function link(scope, element, attrs, controller) {  }]]></link>
    <name>Library Borrow Request Widget</name>
    <option_schema/>
    <public>false</public>
    <roles>x_slrw.student</roles>
    <script><![CDATA[
(function() {
  data.books = [];
  var grBook = new GlideRecord('x_slrw_book');
  grBook.query();
  while(grBook.next()) {
    data.books.push({
      id: grBook.getValue('sys_id'),
      title: grBook.getValue('title'),
      author: grBook.getValue('author'),
      available: grBook.getValue('available_copies')
    });
  }

  if (input && input.action === 'create_request') {
    var checkBook = new GlideRecord('x_slrw_book');
    if (checkBook.get(input.book) && checkBook.available_copies > 0) {
      var grReq = new GlideRecord('x_slrw_request');
      grReq.initialize();
      grReq.book = input.book;
      grReq.duration_days = input.duration;
      grReq.purpose = input.purpose;
      grReq.status = 'requested';
      var newId = grReq.insert();
      
      var getReq = new GlideRecord('x_slrw_request');
      getReq.get(newId);
      data.number = getReq.getValue('number');
      data.success = true;
    } else {
      data.success = false;
      data.message = "Book out of stock.";
    }
  }
})();
]]]]><![CDATA[></script>
    <servicenow>false</servicenow>
    <sys_class_name>sp_widget</sys_class_name>
    <sys_id>64af1040c3b01110bf554191d84028ee</sys_id>
    <sys_name>Library Borrow Request Widget</sys_name>
    <template><![CDATA[
<div class="panel panel-default">
  <div class="panel-heading">Academic Library portal</div>
  <div class="panel-body">
    <div class="book-card" ng-repeat="b in data.books" ng-class="{'selected': c.data.selectedBook == b.id}" ng-click="c.selectBook(b.id)">
      <h4>{{b.title}}</h4>
      <p>By {{b.author}}</p>
      <span ng-class="b.available > 0 ? 'in-stock' : 'out-stock'">
        {{b.available > 0 ? 'In Stock' : 'Out of Stock'}}
      </span>
    </div>
  </div>
</div>
]]></template>
  </sp_widget>
</sys_update_xml>

  <!-- Update XML 6: ACL security policy - x_slrw_request read -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_security_acl_25cf1040c3b01110bf554191d84028eb</name>
    <payload><![CDATA[<record_update table="sys_security_acl">
  <sys_security_acl action="INSERT_OR_UPDATE">
    <active>true</active>
    <admin_overrides>true</admin_overrides>
    <description>Grants read access to requests for student requester or library admins.</description>
    <name>x_slrw_request</name>
    <operation display_value="read">read</operation>
    <script><![CDATA[
// Check owner, approver librarian or administrator role
answer = (current.requester == gs.getUserID() || current.approver == gs.getUserID() || gs.hasRole('x_slrw.librarian'));
]]]]><![CDATA[></script>
    <sys_class_name>sys_security_acl</sys_class_name>
    <sys_id>25cf1040c3b01110bf554191d84028eb</sys_id>
    <sys_name>x_slrw_request</sys_name>
    <type display_value="record">record</type>
  </sys_security_acl>
</record_update>]]></payload>
    <target_name>x_slrw_request</target_name>
    <type>Access Control</type>
    <update_set display_value="Smart Library Request Workflow">9bfca100c3b01110bf554191d8402855</update_set>
  </sys_update_xml>
</unload>`;

  return xml;
}

function renderUpdateSetPreview() {
  const container = document.getElementById('updateSetXmlPreview');
  if (!container) return;

  const fullXml = compileUpdateSetXml();
  
  // Cut first 25 lines
  const lines = fullXml.split('\n');
  const preview = lines.slice(0, 25).join('\n') + '\n\n... [Contained XML definitions continue with Table Dictionary, choice lists, AngularJS Widget script, and ACL security records] ...';

  container.textContent = preview;
}

function downloadUpdateSetXml() {
  try {
    const xmlContent = compileUpdateSetXml();
    const blob = new Blob([xmlContent], { type: 'text/xml;charset=utf-8;' });
    
    // Create download link element
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'library_request_workflow_update_set.xml');
    
    // Append to body, click and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('XML Update Set file generated successfully!', 'success');
  } catch (err) {
    showToast('Failed to compile Update Set: ' + err.message, 'error');
  }
}
