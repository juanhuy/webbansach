import React, { useState } from 'react';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import { toast } from 'react-toastify';
import CustomerList from '../components/CustomerManagement/CustomerList';
import CustomerForm from '../components/CustomerManagement/CustomerForm';

const CustomerManagement = () => {
  const [editCustomer, setEditCustomer] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  // Khi user bấm Edit ở list
  const handleEditCustomer = (customer) => {
    setEditCustomer(customer);
    setActiveTab(1); // chuyển sang tab Edit
  };

  // Khi form update xong
  const handleCustomerSuccess = () => {
    setEditCustomer(null);
    setActiveTab(0); // quay lại tab List
    toast.success('Customer data saved successfully');
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6">Customer Management</h2>

      <Tabs selectedIndex={activeTab} onSelect={setActiveTab}>
        <TabList className="flex mb-4 border-b">
          <Tab className="px-4 py-2 mr-2 cursor-pointer rounded-t-lg hover:bg-gray-100">
            Customer List
          </Tab>
          <Tab className="px-4 py-2 mr-2 cursor-pointer rounded-t-lg hover:bg-gray-100">
            {editCustomer ? 'Edit Customer' : 'Add Customer'}
          </Tab>
        </TabList>

        <TabPanel>
          <CustomerList onEdit={handleEditCustomer} />
        </TabPanel>

        <TabPanel>
          <CustomerForm editCustomer={editCustomer} onSuccess={handleCustomerSuccess} />
        </TabPanel>
      </Tabs>
    </div>
  );
};

export default CustomerManagement;
