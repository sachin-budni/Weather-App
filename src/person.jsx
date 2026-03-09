import { memo, useState } from "react";
const Person = ({ name, age }) => {
    console.log("child rendered");
    const [branch, setBranch] = useState('');
    return (
        <div>
            <h1>Person</h1>
            <p>Name: {name}</p>
            <p>Age: {age}</p>
            <p>Branch: {branch}</p>
            <input type="text" value={branch} onChange={(e) => setBranch(e.target.value)} />
        </div>
    )
}

export default memo(Person);
