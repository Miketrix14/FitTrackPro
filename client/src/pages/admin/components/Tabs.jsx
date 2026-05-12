import React, { useState } from 'react';

export const Tabs = ({ defaultValue, children }) => {
  const [value, setValue] = useState(defaultValue);

  const list = [];
  const content = [];

  React.Children.forEach(children, (child) => {
    if (child?.type === TabsList) list.push(child);
    if (child?.type === TabsContent) content.push(child);
  });

  return (
    <div>
      {list.map((child) =>
        React.Children.map(child.props.children, (trigger) =>
          React.cloneElement(trigger, {
            key: trigger.props.value,
            value: trigger.props.value,
            active: value,
            onClick: () => setValue(trigger.props.value)
          })
        )
      )}
      {content.map((child) =>
        React.cloneElement(child, { key: child.props.value, value: child.props.value, active: value })
      )}
    </div>
  );
};

export const TabsList = ({ children }) => (
  <div className="tab-bar overflow-x-auto mb-4">{children}</div>
);

export const TabsTrigger = ({ children, value, active, onClick }) => {
  const isActive = active === value;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tab-item whitespace-nowrap px-4${isActive ? ' active' : ''}`}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ children, value, active }) =>
  active === value ? <div>{children}</div> : null;
