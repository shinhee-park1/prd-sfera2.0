//edit page

const employeeNamesEditPage = []
const uids = []
const selected_employee = []

function showLoadingSign(){
  console.log('loading')
  const dataLoader = document.getElementById("data-loader")
  const dataLoaderMessage = document.getElementById("data-loading-message")

  dataLoader.style.display = 'block';
  dataLoaderMessage.style.display = 'block';
}

function hideLoadingSign(){
  console.log('loaded')

  const dataLoader = document.getElementById("data-loader")
  const dataLoaderMessage = document.getElementById("data-loading-message")

  dataLoader.style.display = 'none';
  dataLoaderMessage.style.display = 'none';
}

//resting state of found is false. this is to check if the type exists in the table
let found = false;


$(document).ready(function(){

  const checkTable = document.getElementById("change-data-table")

  const editSubmitButton = document.getElementById('editSubmit');
  // const allTable = document.getElementById("change-data-table")
  const types = document.getElementById('typeDropdown');
  const previousEndDateInput = document.getElementById('previousEndDate');
  // const previousEndDateInput = document.getElementById('previousEndDate');

  // Retrieve UID from local storage
  const uid = localStorage.getItem('uid');
  console.log(uid)
  document.getElementById("employeeUID").value = uid
  document.getElementById("employee-UID").value = uid

  let post_data = {
    "uid": `${uid}`,
  }

  


  let indiv_data_query = {
    "requestor": "user",
    "query": `select * from hive_metastore.datatools.sfera2_log_changes_final where UID = '${uid}' ORDER BY is_current DESC`
  }

  fetch("http://10.1.38.5:7499/dbq", {
    method: "POST",
    body: JSON.stringify(indiv_data_query),
    headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
  })
  .then(response =>{
    hideLoadingSign()
    return response.json()
  })
  .catch(error => {
    console.log("no responseeeeeee")
    hideLoadingSign()
    document.getElementById("employeeDepartment").innerHTML = ""
    document.getElementById("currentDeptStartDate").innerHTML = ""
    document.getElementById("employeeGroup").innerHTML = ""
    document.getElementById("currentGroupStartDate").innerHTML = ""
    document.getElementById("employeeJobTitle").innerHTML = ""
    document.getElementById("currentJobTitleStartDate").innerHTML = ""
    document.getElementById("employeeSupervisor").innerHTML = ""
    document.getElementById("currentSupervisorStartDate").innerHTML = ""

    document.getElementById("allDataTableBody").innerHTML = tableData;
  })
  .then(data => {
    // console.log(data.data)
    let individualData = data.data
    let tableData = ""
    console.log(individualData.length)
    try{
      console.log("there is data")
      individualData.map((values)=>{

        //populating current data table
        if(values.change_type=="Department" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeDepartment").innerHTML = values.new_value
          document.getElementById("currentDeptStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Group" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeGroup").innerHTML = values.new_value
          document.getElementById("currentGroupStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Job Title" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeJobTitle").innerHTML = values.new_value
          document.getElementById("currentJobTitleStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Supervisor" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeSupervisor").innerHTML = values.new_value
          document.getElementById("currentSupervisorStartDate").innerHTML = values.start_date
        }
  
        //populating all data table
        tableData += `
          <tr id="test">
            <td>${values.UID}</td>
            <td>${values.change_type}</td>
            <td>${values.old_value}</td>
            <td>${values.new_value}</td>
            <td>${values.old_start_date}</td>
            <td>${values.start_date}</td>
            <td>${values.old_end_date}</td>
            <td>${values.end_date}</td>
            <td>${JSON.parse(values.is_current)==true ? '<i class="bi bi-check"></i>' : ''}</td>
          </tr>`;
      })
      document.getElementById("allDataTableBody").innerHTML = tableData;

      //system ID

      // document.getElementById("employee-UID").value = uid

      let indiv_system_id_query = {
        "requestor": "user",
        "query": `SELECT * FROM hive_metastore.datatools.sfera2_employee_system_ids WHERE UID = '${uid}'`
      }

      
      fetch("http://10.1.38.5:7499/dbq", {
        method: "POST",
        body: JSON.stringify(indiv_system_id_query),
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        }
      })
      .then(response => {
        return response.json()
      })
      .then(data => {
        let indiv_system_id_data = data.data

        let tableData = ""
        indiv_system_id_data.map((values) => {
          tableData += `
              <tr id="row${values.id}">
                <td>${values.UID}</td>
                <td>${values.system_name}</td>
                <td>${values.system_id}</td>
              </tr>`;
          
        })
        document.getElementById("tableBody").innerHTML = tableData;
      })
    } catch(error){
      console.log(error)
    }
    
  })
  .then(data => {
    for(let i = 1, row; row = checkTable.rows[i]; i++){
      const cell = row.cells[1]
      console.log("cell", cell.textContent)
      console.log("type", types.value)
      if (types.value == cell.textContent){
        console.log("value exists. previous end date required")

        // if value exists, disable button until all requirements met
        editSubmitButton.disabled = true
        
        //add event listener to previous end date to change edit button back to clickable once entered
        previousEndDateInput.addEventListener('change', function () {
          if(previousEndDateInput.value !== ""){
            editSubmitButton.disabled = false;
          }
        })
        
      }
    }
  })



const newStartDateInput = document.getElementById('newStartDate');
// const previousEndDateInput = document.getElementById('previousEndDate');
const departmentErrorMessage = document.getElementById('error-message');

//Edit Start Date needs to be after End Date



previousEndDateInput.addEventListener('change', function () {
    const startDate = new Date(newStartDateInput.value);
    const endDate = new Date(previousEndDateInput.value);

    if (startDate <= endDate) {
        departmentErrorMessage.textContent = 'Start Date must be after Previous End Date';
    } else {
        departmentErrorMessage.textContent = '';
    }
});

// edit dropdowns populating different values per type

//If There is an old value, previous end date is required





const mandatoryMessage = document.getElementById('mandatory-message')
const editSubmit = document.getElementById('editSubmit');
const allTable = document.getElementById("change-data-table")
const typeDropdown = document.getElementById('typeDropdown');

console.log("herro?")
console.log(allTable)


// for(let i = 0; row < allTable.rows.length; i++){
//   const cell = row.cells[i]
//   console.log(cell.textContent)
// }


typeDropdown.addEventListener('change', function () {

  //check if type exists in all table. if exists, make previous end date required
  // console.log(allTable)

  const selectedType = $(this).val();

  for(let i = 1, row; row = checkTable.rows[i]; i++){
    const cell = row.cells[1]
    console.log("cell", cell.textContent)
    console.log("type", types.value)
    if (types.value == cell.textContent){
      console.log("value exists. previous end date required")
      previousEndDateInput.style.display = 'block'
      previousEndDateTitle.style.display = 'block'

      // if value exists, disable button until all requirements met
      editSubmitButton.disabled = true
      
      //add event listener to previous end date to change edit button back to clickable once entered
      previousEndDateInput.addEventListener('change', function () {
        if(previousEndDateInput.value !== ""){
          editSubmitButton.disabled = false;
        }
      })
    break;
      
    } else {
      editSubmitButton.disabled = false;
      previousEndDateInput.style.display = 'none'
      previousEndDateTitle.style.display = 'none'
    }
  }

  const departmentDropdown = document.getElementById("departmentDropdown");
  const groupDropdown = document.getElementById("groupDropdown");
  const jobTitleDropdown = document.getElementById("jobTitleDropdown")
  const supervisorDropdown = document.getElementById("supervisorDropdown")

  const supervisorFreeformInput = document.getElementById('supervisorFreeformInput');

  if(selectedType == "Group"){
    departmentDropdown.style.display = "none"
    groupDropdown.style.display = ""
    jobTitleDropdown.style.display = "none"
    supervisorDropdown.style.display = "none"

    supervisorFreeformInput.style.display = 'none';
  } else if(selectedType =="Department"){
    departmentDropdown.style.display = ""
    groupDropdown.style.display = "none"
    jobTitleDropdown.style.display = "none"
    supervisorDropdown.style.display = "none"

    supervisorFreeformInput.style.display = 'none';  
  } else if(selectedType == "Job Title"){
    jobTitleDropdown.style.display = ""
    departmentDropdown.style.display = "none"
    groupDropdown.style.display = "none"
    supervisorDropdown.style.display = "none"

    supervisorFreeformInput.style.display = 'none';
  } else if(selectedType == "Supervisor"){
    if(supervisorDropdown.value === 'other'){
      supervisorFreeformInput.style.display = 'block';
    }
    supervisorDropdown.style.display = ""
    jobTitleDropdown.style.display = "none"
    departmentDropdown.style.display = "none"
    groupDropdown.style.display = "none"

    

    supervisorDropdown.addEventListener('change', function() {
          if (supervisorDropdown.value === 'other') {
              supervisorFreeformInput.style.display = 'block';
          } else {
              supervisorFreeformInput.style.display = 'none';
          }
      });
  }
})



// getting department values

const sferaDepartments = []

let get_departments_query = {
  "requestor": "user",
  "query": `select * from hive_metastore.datatools.sfera2_departments`
}

fetch("http://10.1.38.5:7499/dbq", {
  method: "POST",
  body: JSON.stringify(get_departments_query),
  headers: {
      "Content-type": "application/json; charset=UTF-8"
  }
})
.then(response => {
  return response.json()
})
.then(data => {
  // console.log(data.data)
  let departmentNames = data.data
  departmentNames.map((values) => {
    sferaDepartments.push(values.name)
  })

    selectOptions = document.getElementById("departmentDropdown")
      for (i=0; i<sferaDepartments.length; i++){
      selectOptions.options[selectOptions.options.length] = new Option(sferaDepartments[i], sferaDepartments[i])
    }
})

// getting group values

const sferaGroups = []

let get_groups_query = {
  "requestor": "user",
  "query": `select * from hive_metastore.datatools.sfera2_groups`
}

fetch("http://10.1.38.5:7499/dbq", {
  method: "POST",
  body: JSON.stringify(get_groups_query),
  headers: {
      "Content-type": "application/json; charset=UTF-8"
  }
})
.then(response => {
  return response.json()
})
.then(data => {
  // console.log(data.data)
  let groupNames = data.data
  groupNames.map((values) => {
    sferaGroups.push(values.name)
  })

    selectOptions = document.getElementById("groupDropdown")
      sferaGroups.sort()
      for (i=0; i<sferaGroups.length; i++){
      selectOptions.options[selectOptions.options.length] = new Option(sferaGroups[i], sferaGroups[i])
    }
})

 // getting jobtitle values

 const sferaJobTitles = []


 let get_jobtitles_query = {
   "requestor": "user",
   "query": `select * from hive_metastore.datatools.sfera2_jobtitles`
 }

 fetch("http://10.1.38.5:7499/dbq", {
   method: "POST",
   body: JSON.stringify(get_jobtitles_query),
   headers: {
       "Content-type": "application/json; charset=UTF-8"
   }
 })
 .then(response => {
   return response.json()
 })
 .then(data => {
   // console.log(data.data)
   let jobTitleNames = data.data
   jobTitleNames.map((values) => {
     sferaJobTitles.push(values.name)
   })

     selectOptions = document.getElementById("jobTitleDropdown")
       for (i=0; i<sferaJobTitles.length; i++){
       selectOptions.options[selectOptions.options.length] = new Option(sferaJobTitles[i], sferaJobTitles[i])
     }
 })

 // getting supervisor values

 const sferaManagers = []

 let get_supervisors_query = {
   "requestor": "user",
   "query": `SELECT NAME FROM hive_metastore.datatools.sfera2_employees where IS_SUPERVISOR = true`
 }

 fetch("http://10.1.38.5:7499/dbq", {
   method: "POST",
   body: JSON.stringify(get_supervisors_query),
   headers: {
       "Content-type": "application/json; charset=UTF-8"
      }
    })
    .then(response => {
      return response.json()
    })
    .then(data => {
      // console.log(data.data)
      let supervisorNames = data.data
      supervisorNames.map((values) => {
        sferaManagers.push(values.NAME)
      })
  
        selectOptions = document.getElementById("supervisorDropdown")
          for (i=0; i<sferaManagers.length; i++){
          selectOptions.options[selectOptions.options.length] = new Option(sferaManagers[i], sferaManagers[i])
        }
        var newOptionText = "Other";
        var newOptionValue = "other";
        var newOption = new Option(newOptionText, newOptionValue);
        selectOptions.appendChild(newOption);
    })
  
  
      const employeeUIDS = []
      // gets employee names to populate dropdown
  
  
      let employee_post_data = {
        "requestor": "user",
        "query": `select * from hive_metastore.datatools.sfera2_employees order by name;`
      }
  
      fetch("http://10.1.38.5:7499/dbq", {
        method: "POST",
        body: JSON.stringify(employee_post_data),
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        }
      })
      .then(response =>{
        return response.json()
      })
      .then(data => {
        // console.log(data.data)
        data.data.map((values)=>{
          employeeNamesEditPage.push(values.name)
          employeeUIDS.push(values.UID)
        })
  
        selectOptions = document.getElementById("employeee-dropdown")
        var searchInput = document.getElementById("search-input");
  
        function populateDropdownEdit() {
            // selectOptions.innerHTML = ""; // Clear existing options
  
            for (var i = 0; i < employeeNamesEditPage.length; i++) {
                var option = document.createElement("option");
                option.value = employeeUIDS[i];
                option.textContent = employeeNamesEditPage[i]; 
                selectOptions.appendChild(option);
            }
  
            const selectedValue = localStorage.getItem("uid")
            console.log(selectedValue)
            selectOptions.value = selectedValue

            const selectedOption = selectOptions.options[selectOptions.selectedIndex];
            const selectedOptionInnerHTML = selectedOption.innerHTML;
            // console.log(selectedOptionInnerHTML)

            selected_employee.push(selectedOptionInnerHTML)
            // if (localStorage.getItem("employee")){
            //   const selectedValue = localStorage.getItem("employee")
            //   console.log(selectedValue)
            //   selectOptions.value = selectedValue
            // }
        }
  
        
  
        populateDropdownEdit()
      })
  
       // gets new object change submission data

    // Initialize a variable to keep track of the last used ID
    const idCounter = {
      lastRowId: 0,
    };

      // Function to generate a new unique ID for each row
      function generateRowId() {
        idCounter.lastRowId++;
        return `row${idCounter.lastRowId}`;
      }

      let get_pre_changes_query = {
        "requestor": "user",
        "query": `select * from hive_metastore.datatools.pre_sfera_changes`
      }

      fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify(get_pre_changes_query),
      headers: {
          "Content-type": "application/json; charset=UTF-8"
      }
      })
      .then(response => {
        return response.json()
      })
      .then(data => {
        console.log(data.data)
        preChangesData = data.data

        let tableData = "";
        preChangesData.map((values) => {
        const tableRowId = generateRowId();

        uids.push(values.UID);
        tableData += `
          <tr id="${tableRowId}">
            <td id="uid${tableRowId}">${values.UID}</td>
            <td id="changetype${tableRowId}">${values.new_object}</td>
            <td>${values.new_value}</td>
            <td>${values.new_start_date}</td>
            <td id="prevEndDate${tableRowId}">${values.previous_end_date}</td>
            <td><i class="bi bi-trash" data-row-id="${tableRowId}"></i></td>
          </tr>`;
          if (preChangesData.length > 0){
            $("#new-changes-container").show()
            $("#new-changes-table").show()
            $("#pre-change-submit").show()
            $("#new-changes-title").show()
          } else{
            console.log("no data")
          }
        });
        document.getElementById("editTableBody").innerHTML = tableData;
  
        // Attach click event listener to all trash icons
        const trashIcons = document.querySelectorAll('.bi-trash');
        trashIcons.forEach((icon) => {
          icon.addEventListener('click', (event) => {
            const rowId = event.target.getAttribute('data-row-id');
            const rowToRemove = document.getElementById(rowId);
  
            console.log(rowId)
            console.log(rowToRemove)
  
            const row = document.getElementById(rowId);
  
            // Extract values from the clicked row
            const value0 = rowToRemove.cells[0].textContent;
            const value1 = rowToRemove.cells[1].textContent;
            const value2 = rowToRemove.cells[2].textContent;
            const value3 = rowToRemove.cells[3].textContent;
            const value4 = rowToRemove.cells[4].textContent;
  
            // Now you have the values from the clicked row
            console.log("Value 0: " + value0);
            console.log("Value 1: " + value1);
            console.log("Value 2: " + value2);
            console.log("Value 3: " + value3);
            console.log("Value 4: " + value4);
            if (rowToRemove) {
              rowToRemove.remove(); // Remove the row
  
              let delete_query = {
                "requestor": "user",
                "query": `DELETE FROM hive_metastore.datatools.pre_sfera_changes
                  WHERE
                  UID = ${value0}
                  AND NEW_OBJECT = '${value1}'
                  AND NEW_VALUE = '${value2}'
                  AND NEW_START_DATE = '${value3}'`
                }
        
                fetch("http://10.1.38.5:7499/dbq", {
                  method: "POST",
                  body: JSON.stringify(delete_query),
                  headers: {
                      "Content-type": "application/json; charset=UTF-8"
                  }
                })
                
                // let post_data = {
                //   "uid": `${value0}`,
                //   "new_object": `${value1}`,
                //   "new_value": `${value2}`,
                //   "new_start_date": `${value3}`,
                //   "previous_end_date": `${value4}`
                // }
          
          
                // fetch('https://publicdma.carruslearn.com/api/pre_sfera_changes', {
                // method: "DELETE",
                // body: JSON.stringify(post_data),
                // headers: {
                //     "Content-type": "application/json; charset=UTF-8"
                //   }
                // })
              }
                });
    
          });
            
          })
    })

function getEmployeeData(){
  showLoadingSign()
  const uid = document.getElementById("employeee-dropdown").value
  console.log(uid)

  localStorage.setItem('uid', uid);

  document.getElementById("employeeUID").value = uid
  document.getElementById("employee-UID").value = uid

  let indiv_data_query = {
    "requestor": "user",
    "query": `select * from hive_metastore.datatools.sfera2_log_changes_final where UID = '${uid}' ORDER BY is_current DESC`
  }

  fetch("http://10.1.38.5:7499/dbq", {
    method: "POST",
    body: JSON.stringify(indiv_data_query),
    headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
  })
  .then(response =>{
    hideLoadingSign()
    return response.json()
  })
  .catch(error => {
    let tableData = ""
    console.log("no responseeeeeee")
    hideLoadingSign()
    document.getElementById("employeeDepartment").innerHTML = ""
    document.getElementById("currentDeptStartDate").innerHTML = ""
    document.getElementById("employeeGroup").innerHTML = ""
    document.getElementById("currentGroupStartDate").innerHTML = ""
    document.getElementById("employeeJobTitle").innerHTML = ""
    document.getElementById("currentJobTitleStartDate").innerHTML = ""
    document.getElementById("employeeSupervisor").innerHTML = ""
    document.getElementById("currentSupervisorStartDate").innerHTML = ""

    document.getElementById("allDataTableBody").innerHTML = tableData;


    let indiv_system_id_query = {
      "requestor": "user",
      "query": `SELECT * FROM hive_metastore.datatools.sfera2_employee_system_ids WHERE UID = '${uid}'`
    }

    
    fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify(indiv_system_id_query),
      headers: {
          "Content-type": "application/json; charset=UTF-8"
      }
    })
    .then(response => {
      hideLoadingSign()
      return response.json()
    })
    .catch(error => {
      let systemIDtableData = ""
      console.log("no system id data")
      document.getElementById("tableBody").innerHTML = systemIDtableData;
    })
    .then(data => {
      console.log(data.data)
      let indiv_system_id_data = data.data

      if (indiv_system_id_data === undefined){
        console.log("no system ID data")
        
        systemIDtableData = ""

        document.getElementById("tableBody").innerHTML = systemIDtableData;
      } else{
        console.log("there is system ID data")
        let systemIDtableData = ""
        indiv_system_id_data.map((values) => {
          console.log(values)
          systemIDtableData += `
              <tr id="row${values.id}">
                <td>${values.UID}</td>
                <td>${values.system_name}</td>
                <td>${values.system_id}</td>
              </tr>`;
          
        })
        document.getElementById("tableBody").innerHTML = systemIDtableData;
      }

      // let tableData = ""
      // indiv_system_id_data.map((values) => {
      //   console.log(values)
      //   tableData += `
      //       <tr id="row${values.id}">
      //         <td>${values.UID}</td>
      //         <td>${values.system_name}</td>
      //         <td>${values.system_id}</td>
      //       </tr>`;
        
      // })
      
    })
  })
  .then(data => {
    console.log(data.data)
    let individualData = data.data
    let tableData = ""
    // if (individualData.length > 0){
    //   console.log("there is data")
    // } else{
    //   console.log("no data")
    // }
    if (individualData === undefined){
      console.log("no data")
      document.getElementById("employeeDepartment").innerHTML = ""
      document.getElementById("currentDeptStartDate").innerHTML = ""
      document.getElementById("employeeGroup").innerHTML = ""
      document.getElementById("currentGroupStartDate").innerHTML = ""
      document.getElementById("employeeJobTitle").innerHTML = ""
      document.getElementById("currentJobTitleStartDate").innerHTML = ""
      document.getElementById("employeeSupervisor").innerHTML = ""
      document.getElementById("currentSupervisorStartDate").innerHTML = ""

      document.getElementById("allDataTableBody").innerHTML = tableData;

    } else{
      console.log("IT WORKSSS")
      individualData.map((values)=>{

        //populating current data table
        if(values.change_type=="Department" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeDepartment").innerHTML = values.new_value
          document.getElementById("currentDeptStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Group" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeGroup").innerHTML = values.new_value
          document.getElementById("currentGroupStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Job Title" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeJobTitle").innerHTML = values.new_value
          document.getElementById("currentJobTitleStartDate").innerHTML = values.start_date
        } else if(values.change_type=="Supervisor" && JSON.parse(values.is_current)==true){
          document.getElementById("employeeSupervisor").innerHTML = values.new_value
          document.getElementById("currentSupervisorStartDate").innerHTML = values.start_date
        }
  
        //populating all data table
        tableData += `
          <tr id="test">
            <td>${values.UID}</td>
            <td>${values.change_type}</td>
            <td>${values.old_value}</td>
            <td>${values.new_value}</td>
            <td>${values.old_start_date}</td>
            <td>${values.start_date}</td>
            <td>${values.old_end_date}</td>
            <td>${values.end_date}</td>
            <td>${JSON.parse(values.is_current)==true ? '<i class="bi bi-check"></i>' : ''}</td>
          </tr>`;
      })
      document.getElementById("allDataTableBody").innerHTML = tableData;

    }

    let indiv_system_id_query = {
      "requestor": "user",
      "query": `SELECT * FROM hive_metastore.datatools.sfera2_employee_system_ids WHERE UID = '${uid}'`
    }

    
    fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify(indiv_system_id_query),
      headers: {
          "Content-type": "application/json; charset=UTF-8"
      }
    })
    .then(response => {
      hideLoadingSign()
      return response.json()
    })
    .catch(error => {
      let systemIDtableData = ""
      console.log("no system id data")
      document.getElementById("tableBody").innerHTML = systemIDtableData;
    })
    .then(data => {
      console.log(data.data)
      let indiv_system_id_data = data.data

      if (indiv_system_id_data === undefined){
        console.log("no system ID data")
        
        systemIDtableData = ""

        document.getElementById("tableBody").innerHTML = systemIDtableData;
      } else{
        console.log("there is system ID data")
        let systemIDtableData = ""
        indiv_system_id_data.map((values) => {
          console.log(values)
          systemIDtableData += `
              <tr id="row${values.id}">
                <td>${values.UID}</td>
                <td>${values.system_name}</td>
                <td>${values.system_id}</td>
              </tr>`;
          
        })
        document.getElementById("tableBody").innerHTML = systemIDtableData;
      }

      
    })

  })
  
}


function changesSubmit(){
  document.getElementById("new-changes-table").classList.add("submit-table")
}

async function editSubmit(){
  
  console.log('clicked')
  $("#loader").show()
  const uid = document.getElementById("employeeUID").value
  const typeValue = document.getElementById("typeDropdown").value
  // const newValue = document.getElementById("newValue").value
  const start_date = document.getElementById("newStartDate").value
  let previous_end_date = document.getElementById("previousEndDate").value
  // if (document.getElementById("previousEndDate").value == ""){
  //   previous_end_date = null
  // } else{
  //   previous_end_date = document.getElementById("previousEndDate").value
  // }
  console.log(uid, typeValue, start_date, previous_end_date)

  try{
    if(typeValue=="Department"){
      const old_start_date = document.getElementById("currentDeptStartDate").innerHTML
      const oldValue = document.getElementById("employeeDepartment").innerHTML
  
      const newValue = document.getElementById("departmentDropdown").value
  
      if (previous_end_date == "" && found != true){
        previous_end_date = null
  
        let submit_department_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', null)`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_department_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      } else {
        let submit_department_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', '${previous_end_date}')`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_department_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      }
  
  
    
      console.log("Department Start", old_start_date, oldValue)
      location.reload()
    } else if(typeValue=="Group"){
      const old_start_date = document.getElementById("currentGroupStartDate").innerHTML
      const oldValue = document.getElementById("employeeGroup").innerHTML
  
      const newValue = document.getElementById("groupDropdown").value
      if (previous_end_date == ""){
        previous_end_date = null
  
        let submit_group_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', null)`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_group_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      } else{
        let submit_group_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', '${previous_end_date}')`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_group_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      }
  
    
      console.log("Group Start", old_start_date, oldValue)
      location.reload()
    } else if(typeValue=="Job Title"){
      const old_start_date = document.getElementById("currentJobTitleStartDate").innerHTML
      const oldValue = document.getElementById("employeeJobTitle").innerHTML
  
      const newValue = document.getElementById("jobTitleDropdown").value
  
      //if job title updates to ADM Team leader, updating supervisor column to true
      if(newValue == "ADM Team Leader"){
        let update_to_supervisor_query = {
          "requestor": "user",
          "query": `UPDATE hive_metastore.datatools.sfera2_employees set is_supervisor=true where UID=${uid}`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(update_to_supervisor_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
  
      }
  
      if (previous_end_date == ""){
        previous_end_date = null
        let submit_jobtitle_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', null)`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_jobtitle_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      } else{
        let submit_jobtitle_query = {
          "requestor": "user",
          "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
          VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', '${previous_end_date}')`
        }
    
        await fetch("http://10.1.38.5:7499/dbq", {
          method: "POST",
          body: JSON.stringify(submit_jobtitle_query),
          headers: {
              "Content-type": "application/json; charset=UTF-8"
          }
        })
      }
  
      console.log("Job Title", old_start_date, oldValue)
      location.reload()
    } else if(typeValue=="Supervisor"){
      const old_start_date = document.getElementById("currentSupervisorStartDate").innerHTML
      const oldValue = document.getElementById("employeeSupervisor").innerHTML
  
      const newValue = document.getElementById("supervisorDropdown").value
  
      if(newValue=='other'){
        const supervisorFreeformInput = document.getElementById('supervisorFreeformInput').value;
  
        if (previous_end_date == ""){
          let submit_supervisor_query = {
            "requestor": "user",
            "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
            VALUES (${uid}, "${typeValue}", "${supervisorFreeformInput}", '${start_date}', null)`
          }
      
          await fetch("http://10.1.38.5:7499/dbq", {
            method: "POST",
            body: JSON.stringify(submit_supervisor_query),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
          })
        } else {
          let submit_supervisor_query = {
            "requestor": "user",
            "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
            VALUES (${uid}, "${typeValue}", "${supervisorFreeformInput}", '${start_date}', '${previous_end_date}')`
          }
      
          await fetch("http://10.1.38.5:7499/dbq", {
            method: "POST",
            body: JSON.stringify(submit_supervisor_query),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
          })
        }
  
        
      } else{
  
  
  
        if (previous_end_date == ""){
          let submit_supervisor_query = {
            "requestor": "user",
            "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
            VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', null)`
          }
      
          await fetch("http://10.1.38.5:7499/dbq", {
            method: "POST",
            body: JSON.stringify(submit_supervisor_query),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
          })
        } else {
          let submit_supervisor_query = {
            "requestor": "user",
            "query": `INSERT INTO hive_metastore.datatools.pre_sfera_changes
            VALUES (${uid}, "${typeValue}", "${newValue}", '${start_date}', '${previous_end_date}')`
          }
      
          await fetch("http://10.1.38.5:7499/dbq", {
            method: "POST",
            body: JSON.stringify(submit_supervisor_query),
            headers: {
                "Content-type": "application/json; charset=UTF-8"
            }
          })
        }
        console.log("Supervisor Start", old_start_date, oldValue)
        location.reload()
      }
    }
    
  } catch(error){
    console.error("Error:", error);
    location.reload()
  }
  

  // setTimeout(function () {
  //   location.reload();
  // }, 5000);
  

}




// async function finalSubmit() {
//   $("#final-submit-loader").show();

//   // ... (rest of your code)

//   $("#final-submit-loader").show()
  
//   const tableData = document.getElementById("change-data-table")
//   console.log(tableData)

//   // if (tableData.rows.length > 1){
//   //   console.log("Table has rows")
//   // } else {
//   //   console.log("empty")
//   // }
  
//   console.log("test")
//   const table = document.getElementById("new-changes-table")
//   const numRows = table.rows.length
//   console.log(numRows)

//   const uids = []
//   const changeTypes = []
//   const previousEndDates = []

//   for (let i = 1; i < numRows; i++) {
//     const row = table.rows[i];
//     const uid = row.querySelector(`#uid${row.id}`).textContent;
//     const changeType = row.querySelector(`#changetype${row.id}`).textContent;
//     const previousEndDate = row.querySelector(`#prevEndDate${row.id}`).textContent
//     // console.log(uid, changeType)
//     uids.push(uid)
//     changeTypes.push(changeType)
//     previousEndDates.push(previousEndDate)
    
//   }
//   console.log(uids)
//   console.log(changeTypes)
//   console.log(previousEndDates)

  

//   // Perform fetch requests sequentially using async/await
//   try {
//     for (const uidIndex in uids) {
//       const uid = uids[uidIndex];
//       const changeType = changeTypes[uidIndex];
//       const prevEndDate = previousEndDates[uidIndex];

//       let update_false_query = {
//         "requestor": "user",
//         "query": `UPDATE hive_metastore.datatools.sfera2_log_changes SET is_current = false, end_date = '${prevEndDate}' WHERE (UID=${uid} and change_type="${changeType}" and is_current=true)`
//       };

//       let submit_changes_query = {
//         "requestor": "user",
//         "query": `INSERT into hive_metastore.datatools.sfera2_log_changes (UID, CHANGE_TYPE, NEW_VALUE, START_DATE, OLD_END_DATE, IS_CURRENT)
//         SELECT UID, NEW_OBJECT, NEW_VALUE, NEW_START_DATE, PREVIOUS_END_DATE, true as IS_CURRENT FROM hive_metastore.datatools.pre_sfera_changes`
//       }

//       let delete_pre_changes_query = {
//         "requestor": "user",
//         "query": `DELETE FROM hive_metastore.datatools.pre_sfera_changes`
//       }

//       let final_submit_changes_query = {
//         "requestor": "user",
//         "query": `CREATE OR REPLACE TABLE hive_metastore.datatools.sfera2_log_changes_final
//         AS
//         SELECT UID,
//             change_type,
//             lag(new_value) over(PARTITION BY UID, change_type ORDER BY start_date) as old_value, 
//             new_value, 
//             lag(start_date) over(PARTITION BY UID, change_type ORDER BY start_date) as old_start_date, 
//             start_date,
//             lag(end_date) over(PARTITION BY UID, change_type ORDER BY start_date) as old_end_date,
//             end_date, 
//             is_current
//         from hive_metastore.datatools.sfera2_log_changes ORDER BY UID, change_type, start_date`
//       }

//       await fetch("http://10.1.38.5:7499/dbq", {
//         method: "POST",
//         body: JSON.stringify(update_false_query),
//         headers: {
//           "Content-type": "application/json; charset=UTF-8"
//         }
//       });

//       await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(submit_changes_query),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//       });

//       await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(delete_pre_changes_query),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//       });

//       await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(final_submit_changes_query),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//       });

      
//     }
    

//     // Perform other fetch requests in sequence
    
//     // Reload the page after a delay
    
//   } catch (error) {
//     console.error("Error:", error);
//     // Handle errors here
//   }
//   setTimeout(function () {
//     location.reload();
//   }, 9000);
// }


//8/12******
// async function finalSubmit() {
//   $("#final-submit-loader").show();

//   const table = document.getElementById("new-changes-table");
//   const numRows = table.rows.length;

//   const uids = [];
//   const changeTypes = [];
//   const previousEndDates = [];

//   for (let i = 1; i < numRows; i++) {
//     const row = table.rows[i];
//     const uid = row.querySelector(`#uid${row.id}`).textContent;
//     const changeType = row.querySelector(`#changetype${row.id}`).textContent;
//     const previousEndDate = row.querySelector(`#prevEndDate${row.id}`).textContent;
//     uids.push(uid);
//     changeTypes.push(changeType);
//     previousEndDates.push(previousEndDate);
//   }

//   try {
//     // 1. Update existing "current" records to set is_current = false
//     for (const uidIndex in uids) {
//       const uid = uids[uidIndex];
//       const changeType = changeTypes[uidIndex];
//       const prevEndDate = previousEndDates[uidIndex];

//       const updateQuery = {
//         "requestor": "user",
//         "query": `UPDATE hive_metastore.datatools.sfera2_log_changes 
//                   SET is_current = false, end_date = '${prevEndDate}' 
//                   WHERE UID=${uid} AND change_type="${changeType}" AND is_current=true`
//       };

//       await fetch("http://10.1.38.5:7499/dbq", {
//         method: "POST",
//         body: JSON.stringify(updateQuery),
//         headers: {
//           "Content-type": "application/json; charset=UTF-8"
//         }
//       });
//     }

//     // 2. Insert all new records from pre_sfera_changes
//     const insertQuery = {
//       "requestor": "user",
//       "query": `INSERT INTO hive_metastore.datatools.sfera2_log_changes 
//                 (UID, CHANGE_TYPE, NEW_VALUE, START_DATE, OLD_END_DATE, IS_CURRENT)
//                 SELECT UID, NEW_OBJECT, NEW_VALUE, NEW_START_DATE, PREVIOUS_END_DATE, true 
//                 FROM hive_metastore.datatools.pre_sfera_changes`
//     };

//     await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(insertQuery),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//     });

//     // 3. Delete processed staging table
//     const deleteQuery = {
//       "requestor": "user",
//       "query": `DELETE FROM hive_metastore.datatools.pre_sfera_changes`
//     };

//     await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(deleteQuery),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//     });

//     // 4. Recompute final log view
//     const refreshFinalQuery = {
//       "requestor": "user",
//       "query": `CREATE OR REPLACE TABLE hive_metastore.datatools.sfera2_log_changes_final
//             AS
//         SELECT UID,
//             change_type,
//             lag(new_value) over(PARTITION BY UID, change_type ORDER BY start_date ) as old_value, 
//             new_value, 
//             lag(start_date) over(PARTITION BY UID, change_type ORDER BY start_date  ) as old_start_date, 
//             start_date,
//             lag(end_date) over(PARTITION BY UID, change_type ORDER BY start_date) as old_end_date,
//             end_date, 
//             is_current
//         from hive_metastore.datatools.sfera2_log_changes
//         ORDER BY UID, change_type, start_date`
//     };

//     await fetch("http://10.1.38.5:7499/dbq", {
//       method: "POST",
//       body: JSON.stringify(refreshFinalQuery),
//       headers: {
//         "Content-type": "application/json; charset=UTF-8"
//       }
//     });

//     // 5. Reload the page after a short delay
//     location.reload()
//     // setTimeout(function () {
//     //   location.reload();
//     // }, 9000);

//   }
//   catch (error) {
//     console.log("Error:", error);
//     // alert("An error occurred during final submission. Please check console.");
//   }
// }

async function finalSubmit() {
  $("#final-submit-loader").show();

  const table = document.getElementById("new-changes-table");
  const numRows = table.rows.length;

  const uids = [];
  const changeTypes = [];
  const previousEndDates = [];

  for (let i = 1; i < numRows; i++) {
    const row = table.rows[i];
    uids.push(row.querySelector(`#uid${row.id}`).textContent);
    changeTypes.push(row.querySelector(`#changetype${row.id}`).textContent);
    previousEndDates.push(row.querySelector(`#prevEndDate${row.id}`).textContent);
  }

  try {
    // 1. Update existing "current" records
    for (let i = 0; i < uids.length; i++) {
      await fetch("http://10.1.38.5:7499/dbq", {
        method: "POST",
        body: JSON.stringify({
          requestor: "user",
          query: `UPDATE hive_metastore.datatools.sfera2_log_changes 
                  SET is_current = false, end_date = '${previousEndDates[i]}' 
                  WHERE UID=${uids[i]} 
                    AND change_type="${changeTypes[i]}" 
                    AND is_current=true`
        }),
        headers: { "Content-type": "application/json; charset=UTF-8" }
      });
    }

    // 2. Insert all new records
    await fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify({
        requestor: "user",
        query: `INSERT INTO hive_metastore.datatools.sfera2_log_changes 
                (UID, CHANGE_TYPE, NEW_VALUE, START_DATE, OLD_END_DATE, IS_CURRENT)
                SELECT UID, NEW_OBJECT, NEW_VALUE, NEW_START_DATE, PREVIOUS_END_DATE, true 
                FROM hive_metastore.datatools.pre_sfera_changes`
      }),
      headers: { "Content-type": "application/json; charset=UTF-8" }
    });

    // 3. Delete processed staging table
    await fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify({
        requestor: "user",
        query: `DELETE FROM hive_metastore.datatools.pre_sfera_changes`
      }),
      headers: { "Content-type": "application/json; charset=UTF-8" }
    });

    // 4. Recompute final log view
    await fetch("http://10.1.38.5:7499/dbq", {
      method: "POST",
      body: JSON.stringify({
        requestor: "user",
        query: `CREATE OR REPLACE TABLE hive_metastore.datatools.sfera2_log_changes_final
                AS
                SELECT UID,
                       change_type,
                       lag(new_value) over(PARTITION BY UID, change_type ORDER BY start_date) as old_value, 
                       new_value, 
                       lag(start_date) over(PARTITION BY UID, change_type ORDER BY start_date) as old_start_date, 
                       start_date,
                       lag(end_date) over(PARTITION BY UID, change_type ORDER BY start_date) as old_end_date,
                       end_date, 
                       is_current
                FROM hive_metastore.datatools.sfera2_log_changes
                ORDER BY UID, change_type, start_date`
      }),
      headers: { "Content-type": "application/json; charset=UTF-8" }
    });

  } catch (err) {
    // Optionally log errors here, but do not block reload
    console.error("Submission error:", err);
  } finally {
    // Reload no matter what
    location.reload();
  }
}





//system ID contents

const employeeNames = []
const employeeUIDS = []
const systemNames = []

$(document).ready(function(){
  // $('#system-id-table').DataTable()
  // gets employee names to populate dropdown
  // fetch('https://publicdma.carruslearn.com/api/sfera', {
  // })
  // .then(response => {
  //     return response.json();
  // })
  // .then(data => {
      
  //     data.map((values)=>{
  //         employeeNames.push(values[1])
  //         employeeUIDS.push(values[0])
  //     })


  // })

  let get_system_names_query = {
    "requestor": "user",
    "query": `SELECT * FROM hive_metastore.datatools.sfera2_system_names ORDER BY ID`
  }

  fetch("http://10.1.38.5:7499/dbq", {
    method: "POST",
    body: JSON.stringify(get_system_names_query),
    headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
  })
  .then(response => {
    return response.json()
  })
  .then(data => {
    let system_names = data.data
    system_names.map((values)=>{
      systemNames.push(values.name)
    })

    selectOptions = document.getElementById("system-dropdown")

      function populateDropdown() {
          selectOptions.innerHTML = ""; // Clear existing options

          for (var i = 0; i < systemNames.length; i++) {
              var option = document.createElement("option");
              option.value = systemNames[i];
              option.textContent = systemNames[i];
              selectOptions.appendChild(option);
          }
      }

      populateDropdown()
  })
      
    
});


function systemIDSubmit(){


  $("#system-submit-loader").show()
  console.log("clicked")

  const systemValue = document.getElementById("system-dropdown").value
  const employeeUID = document.getElementById("employee-UID").value
  const systemIdValue = document.getElementById("employeeSystemID").value
  console.log(systemValue, employeeUID, systemIdValue)

  const currentDate = new Date();
  const isoTimestamp = currentDate.toISOString();
  console.log(isoTimestamp);


  let system_id_submit_query = {
    "requestor": "user",
    "query": `INSERT INTO hive_metastore.datatools.sfera2_employee_system_ids VALUES(${employeeUID}, '${systemValue}', '${systemIdValue}', '${isoTimestamp}')
    `
  }

  fetch("http://10.1.38.5:7499/dbq", {
    method: "POST",
    body: JSON.stringify(system_id_submit_query),
    headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
  })


  setTimeout(function () {
    location.reload();
  }, 3000);
}

//terminate functionality

//initial terminate button
function terminate(){

  var select = document.getElementById("employeee-dropdown");
  var selectedOption = select.options[select.selectedIndex];
  var employee = selectedOption.text;
  console.log(employee)


  const confirmation = confirm(`Are you sure you want to terminate ${employee}?`)

  if(confirmation){
    finalTerminate()
  } else{
    alert(`${employee} has not been terminated.`)
  }
}


//once confirmed, or press submit after terminate, this adds the termination date in databricks
async function finalTerminate(){
  $("#terminate-loader").show()
  const UID = document.getElementById("employeee-dropdown").value
  // const employee = employeeNamesEditPage[UID]

  var select = document.getElementById("employeee-dropdown");
  var selectedOption = select.options[select.selectedIndex];
  var employee = selectedOption.text;
  console.log(employee)

  const terminationDate = document.getElementById("terminationDate").value
  console.log(terminationDate)

  

  //rest of code to add termination date and update end dates

  let terminate_query = {
    "requestor": "user",
    "query": `UPDATE hive_metastore.datatools.sfera2_employees SET termination_date='${terminationDate}' where UID=${UID}`
  }

  await fetch("http://10.1.38.5:7499/dbq", {
    method: "POST",
    body: JSON.stringify(terminate_query),
    headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
  })

  await alert(`${employee} has been terminated in the system.` )

  await setTimeout(function () {
    location.reload();
  }, 1000);
}