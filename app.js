const express = require('express')
const app = express()
app.use(express.json())

const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

let db = null

const InitializeConnectionWithDb = async () => {
  try {
    db = await open({
      filename: path.join(__dirname, './covid19India.db'),
      driver: sqlite3.Database,
    })
  } catch (err) {
    console.log(`Connection Failed : ${err}`)
  }
}

InitializeConnectionWithDb()

app.get('/states/', async (request, response) => {
  let dbQuery = `
    SELECT state_id as stateId,state_name as stateName, population FROM STATE;
    `
  const listOfStates = await db.all(dbQuery)
  response.send(listOfStates)
})

app.get('/states/:stateId', async (request, response) => {
  const {stateId} = request.params
  let dbQuery = `
    SELECT state_id as stateId,state_name as stateName, population FROM STATE WHERE stateId = ${stateId};
    `
  const searchedState = await db.get(dbQuery)
  response.send(searchedState)
})

app.post('/districts/', async (request, response) => {
  const newDistrict = request.body
  let {districtName, stateId, cases, cured, active, deaths} = newDistrict

  let dbQuery = `
  INSERT INTO DISTRICT (district_name,state_id,cases,cured,active,deaths) VALUES ('${districtName}',${stateId},${cases},${cured},${active},${deaths});
  `
  const newAddedDistrict = await db.run(dbQuery)
  response.send('District Successfully Added')
})

app.get('/districts/:districtId', async (request, response) => {
  const {districtId} = request.params
  let dbQuery = `
    SELECT district_id as districtId,district_name as districtName, state_id as stateId, cases, cured, active, deaths FROM DISTRICT WHERE districtId = ${districtId};
    `
  const searchDistrict = await db.get(dbQuery)
  response.send(searchDistrict)
})

app.delete('/districts/:districtId', async (request, response) => {
  const {districtId} = request.params
  let dbQuery = `
    DELETE FROM DISTRICT WHERE districtId = ${districtId};
    `
  const searchDistrict = await db.run(dbQuery)
  response.send('District Removed')
})

app.put('/districts/:districtId', async (request, response) => {
  const {districtId} = request.params
  const newDistrict = request.body
  let {districtName, stateId, cases, cured, active, deaths} = newDistrict

  let dbQuery = `
  UPDATE DISTRICT
  SET district_name = '${districtName}',
  state_id = ${stateId},cases = ${cases},
  cured =${cured},
  active = ${active},
  deaths =${deaths} 
  WHERE district_id = ${districtId};
  `
  const newAddedDistrict = await db.run(dbQuery)
  response.send('District Details Updated')
})

app.get('/states/:stateId/stats/', async (request, response) => {
  const {stateId} = request.params
  let dbQuery = `
    SELECT sum(cases) as totalCases,
    sum(cured) as totalCured,
    sum(active) as totalActive,
    sum(deaths) as totalDeaths
     FROM DISTRICT where state_id = ${stateId};
    `
  const stats = await db.get(dbQuery)
  response.send(stats)
})

app.get('/districts/:districtId/details/', async (request, response) => {
  const {districtId} = request.params
  let dbQuery = `
    SELECT state_name as stateName
    FROM DISTRICT join STATE where district_id = ${districtId};
    `
  const searchedStateName = await db.get(dbQuery)
  response.send(searchedStateName)
})

app.listen(3000, () => {
  console.log('server is up and running at 3000')
})


module.exports = app