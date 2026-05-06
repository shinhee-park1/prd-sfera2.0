const managerNames = []
const uidValues = []
const isSupervisorValues = []
const employeeValues = []
const emailValues = []
const hireDateValues = []
const terminationDateValues = []
const supervisorValues = []

const AUTO_REFRESH_INTERVAL_MS = 15 * 1000
const AUTO_REFRESH_SESSION_KEY = 'sferaAutoRefreshCompleted'

function scheduleAutoRefresh() {
  if (window.sessionStorage.getItem(AUTO_REFRESH_SESSION_KEY) === 'true') {
    return
  }

  window.sessionStorage.setItem(AUTO_REFRESH_SESSION_KEY, 'true')
  window.setTimeout(function () {
    window.location.reload()
  }, AUTO_REFRESH_INTERVAL_MS)
}


function showLoadingSign(){
  console.log('loading')
}

function hideLoadingSign(){
  console.log('loaded')

  const dataLoader = document.getElementById("data-loader")
  const dataLoaderMessage = document.getElementById("data-loading-message")

  dataLoader.style.display = 'none';
  dataLoaderMessage.style.display = 'none';
}

$(document).ready(function(){

  //below is testing

  let post_data = {
    "requestor": "shinhee",
    "query": "SELECT * FROM prod_catalog.datatools.sfera2_employees"
  }

  fetch("http://10.1.38.5:7499/dbq/", {
    method: "POST",
    body: JSON.stringify(post_data),
    headers: {
      "Content-type": "application/json; charset=UTF-8"
  }
  })
  .then(response => {
    hideLoadingSign()
    return response.json()
  })
  .then(data =>{
    const final_data = data.data
    final_data.map((values)=>{
      //ensuring boolean values are pushed into array as boolean, and not string
      const isSupervisor = values.is_supervisor === 'true';

      uidValues.push(values.UID)
      isSupervisorValues.push(isSupervisor)
      employeeValues.push(values.name)
      emailValues.push(values.email)
      hireDateValues.push(values.hire_date)
      terminationDateValues.push(values.termination_date)
      // supervisorValues.push(values[6])
    })
  
    const rowData = uidValues.map((uid, index) => {

      return {
          uid: uid,
          // supervisor: isSupervisorValues[index] ? '<i class="bi bi-check"></i>' : '',
          supervisor: isSupervisorValues[index] ? '<i class="bi bi-check"></i>' : '',
          name: employeeValues[index],
          email: emailValues[index],
          hire_date: hireDateValues[index],
          termination_date: terminationDateValues[index],
          edit: `<i class="bi bi-pen" data-uid="${uid}"></i>`
      };
    });
    $('#sferaTable').DataTable( {
      "order": [[2, "asc"]],
      "data": rowData,
      "columns": [
          { "data": "uid" },
          { "data": "supervisor" },
          { "data": "name" },
          { "data": "email" },
          { "data": "hire_date" },
          { "data": "termination_date" },
          { "data": "edit" }
      ]
      } )


      $('#sferaTable').on('click', '.bi.bi-pen', function() {
        // Extract the UID from the data-uid attribute of the clicked icon
        const uid = $(this).data('uid');
        console.log('UID of clicked row:', uid);
        
        // Store UID in local storage
        localStorage.setItem('uid', uid);

        window.location.href = '/edit.html';
    });

    scheduleAutoRefresh()
  })
  .catch(error => {
    console.error('Error loading employee data:', error)
    scheduleAutoRefresh()
  })

  //above is testing

  showLoadingSign();
  
  
});




async function submit(){

  $("#loader").show()

  const employeeName = document.getElementById("employeeName").value
  const employeeEmail = document.getElementById("employeeEmail").value
  const hireDate = document.getElementById("hireDate").value
  let terminationDate = document.getElementById("terminationDate").value

  //check for duplicates

  if (employeeValues.map(employee => employee.toLowerCase()).includes(employeeName.toLowerCase())){
    const spinner = document.getElementById("loader")
    alert(`${employeeName} already exists in the system.`)
    spinner.style.display = 'none';
    
  //if no dupes, execute query
  } else{

    //getting count to generate UID
    let post_data = {
      "requestor": "shinhee",
      "query": "SELECT COUNT(*) FROM prod_catalog.datatools.sfera2_employees"
    }

    await fetch("http://10.1.38.5:7499/dbq/", {
      method: "POST",
      body: JSON.stringify(post_data),
      headers: {
        "Content-type": "application/json; charset=UTF-8"
    }
    })
    .then(response => {
      return response.json()
    })
    .then(data => {
      let count = ""
      const count_data = data.data
      count_data.map((values)=>{
        const keys = Object.keys(values)
        count = values[keys[0]]
        count++
        console.log(count)
      })

      let supervisorValue = ""
      if ($('#supervisorCheck').is(":checked")){
        supervisorValue = true
      } else{
        supervisorValue = false
      }



      if (!terminationDate){
        console.log("no termination date")
        submit_data = {
          "requestor": "user",
          "query": `INSERT INTO prod_catalog.datatools.sfera2_employees VALUES(${count}, '${employeeName}', '${employeeEmail}', '${hireDate}', null, '${supervisorValue}', null)`
        }

      } else{
        console.log("termination date")
        submit_data = {
          "requestor": "user",
          "query": `INSERT INTO prod_catalog.datatools.sfera2_employees VALUES(${count}, '${employeeName}', '${employeeEmail}', '${hireDate}', '${terminationDate}', '${supervisorValue}', null)`
        }

      }

      fetch("http://10.1.38.5:7499/dbq/", {
        method: "POST",
        body: JSON.stringify(submit_data),
        headers: {
          "Content-type": "application/json; charset=UTF-8"
        }
      })
      

    })
    
    await location.reload()
    
  }
}