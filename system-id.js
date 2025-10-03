const employeeNames = []
const employeeUIDS = []
const systemNames = []

$(document).ready(function(){
    // $('#system-id-table').DataTable()
    // gets employee names to populate dropdown
    fetch('https://publicdma.carruslearn.com/api/sfera', {
    })
    .then(response => {
        return response.json();
    })
    .then(data => {

      console.log(data)
        
        data.map((values)=>{
            employeeNames.push(values[1])
            employeeUIDS.push(values[0])
        })
        // selectOptions = document.getElementById("employeee-dropdown")
        // for (i=0; i<employeeNames.length; i++){
        //   selectOptions.options[selectOptions.options.length] = new Option(employeeNames[i], employeeNames[i])
        // }

        selectOptions = document.getElementById("employeee-dropdown")
        var searchInput = document.getElementById("search-input");

        function populateDropdown() {
          selectOptions.innerHTML = ""; // Clear existing options

          for (var i = 0; i < employeeNames.length; i++) {
              var option = document.createElement("option");
              option.value = employeeUIDS[i];
              option.textContent = employeeNames[i];
              selectOptions.appendChild(option);
          }
          if (localStorage.getItem("employee")){
            const selectedValue = localStorage.getItem("employee")
            selectOptions.value = selectedValue
            console.log(selectedValue)
            

            let post_data = {
              "uid": `${selectedValue}`,
            }

            document.getElementById("employee-UID").value = selectedValue

            fetch("https://publicdma.carruslearn.com/api/system_ids", {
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
                console.log(data)
              
                let tableData = ""
                data.map((values)=>{
                  tableData += `
                    <tr id="row${values[0]}">
                      <td>${values[0]}</td>
                      <td>${values[1]}</td>
                      <td>${values[2]}</td>
                    </tr>`;
                })
                document.getElementById("tableBody").innerHTML = tableData;
            })
          }
        }

        populateDropdown()

        searchInput.addEventListener("input", function() {
          var searchText = searchInput.value.toLowerCase();

          selectOptions.innerHTML = ""; // Clear existing options
      
          for (var i = 0; i < employeeNames.length; i++) {
              if (employeeNames[i].toLowerCase().includes(searchText)) {
                  var option = document.createElement("option");
                  option.value = employeeUIDS[i];
                  option.textContent = employeeNames[i];
                  selectOptions.appendChild(option);
                  console.log(option.value)

                  let post_data = {
                    "uid": `${option.value}`,
                  }

                  document.getElementById("employee-UID").value = option.value

                  fetch("https://publicdma.carruslearn.com/api/system_ids", {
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
              
                      let tableData = ""
                      data.map((values)=>{
                        tableData += `
                          <tr id="row${values[0]}">
                            <td>${values[0]}</td>
                            <td>${values[1]}</td>
                            <td>${values[2]}</td>
                          </tr>`;
                      })
                      document.getElementById("tableBody").innerHTML = tableData;
                  })
              }

              
          }     
          


        });
    })
    
    console.log("test")


    fetch('https://publicdma.carruslearn.com/api/sfera_system_names', {
    })
    .then(response => {
        return response.json();
    })
    .then(data => {
        console.log(data)
        data.map((values)=>{
            systemNames.push(values[1])
        })
        // console.log(employeeUIDS)
        // console.log(employeeNames)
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

  // const uidValues = []
  // const systemNameValues = []
  // const systemIdValues = []
  function getEmployeeUID(){
    const employee = document.getElementById("employeee-dropdown").value
    let post_data = {
      "uid": `${employee}`,
    }
    console.log(employee)
    localStorage.setItem("employee", employee)

    document.getElementById("employee-UID").value = employee
    
    fetch("https://publicdma.carruslearn.com/api/system_ids", {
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
        console.log(data)

        let tableData = ""
        data.map((values)=>{
          tableData += `
            <tr id="row${values[0]}">
              <td>${values[0]}</td>
              <td>${values[1]}</td>
              <td>${values[2]}</td>
            </tr>`;
        })
        document.getElementById("tableBody").innerHTML = tableData;
        // if(data.length>0){
        //   data.map((values)=>{
        //     document.getElementById("employee-uid").innerHTML = values[1]
        //     document.getElementById("system").innerHTML = values[2]
        //     document.getElementById("system-id").innerHTML = values[3]
        //   })
        // } else{
        //   document.getElementById("employee-uid").innerHTML = ""
        //   document.getElementById("system").innerHTML = ""
        //   document.getElementById("system-id").innerHTML = ""
        // }
        
       
        
    })
    
    // console.log(uidValues)
  }

  function systemIDSubmit(){


    $("#loader").show()
    console.log("clicked")


    fetch('https://publicdma.carruslearn.com/api/sfera_system_count', {
    })
    .then(response => {
        return response.json();
    })
    .then(data => {
      if(data && data.length > 0){
        count = data[0][0]+1

        const systemValue = document.getElementById("system-dropdown").value
        const employeeUID = document.getElementById("employee-UID").value
        const systemIdValue = document.getElementById("employeeSystemID").value
        console.log(systemValue, employeeUID, systemIdValue)

        let post_data = {
            "UID": `${employeeUID}`,
            "system_name": `${systemValue}`,
            "system_id": `${systemIdValue}`,
            // "created_date": `${departmentEndDate}`
          }


        fetch('https://publicdma.carruslearn.com/api/post_system_ids', {
        method: "POST",
        body: JSON.stringify(post_data),
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        }
        })
      }
      else{
        count = 0+1

        const systemValue = document.getElementById("system-dropdown").value
        const employeeUID = document.getElementById("employee-UID").value
        const systemIdValue = document.getElementById("employeeSystemID").value
        console.log(systemValue, employeeUID, systemIdValue)

        let post_data = {
            "id": `${count}`,
            "UID": `${employeeUID}`,
            "system_name": `${systemValue}`,
            "system_id": `${systemIdValue}`,
            // "created_date": `${departmentEndDate}`
          }


        fetch('https://publicdma.carruslearn.com/api/post_system_ids', {
        method: "POST",
        body: JSON.stringify(post_data),
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        }
        })
      }
    })


    setTimeout(function () {
      location.reload();
    }, 3000);
  }