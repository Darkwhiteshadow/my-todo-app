
import Task from './Task'

function App()
{ 
  return (

    <>
    <div style={{ minHeight: '70vh' , minWidth:'60vw' , display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' , borderRadius:'10px', borderColor:'white' , border:'solid' , borderWidth:'1px' , padding:'20px' , marginTop:'20px' , backgroundColor:'rgba(246, 18, 102, 0.10)', backdropFilter:'blur(5px)'}} >
          
          <h1>My Todo App</h1>
            <Task />
    </div> 
    </>
  )

}

export default App ; 