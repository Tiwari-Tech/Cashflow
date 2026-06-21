import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus } from "lucide-react";
import { useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

type CategoryWithBudget = {
  id: string;
  name: string;
  budget: number;
  spent: number;
  color: string;
};

export default function Categories() {
  const [categories] = useState<CategoryWithBudget[]>([
    {
      id: "1",
      name: "Food",
      budget: 5000,
      spent: 3500,
      color: "bg-green-500",
    },
    {
      id: "2",
      name: "Transport",
      budget: 3000,
      spent: 2700,
      color: "bg-yellow-500",
    },
    {
      id: "3",
      name: "Entertainment",
      budget: 2000,
      spent: 1900,
      color: "bg-red-500",
    },
  ]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
            <p className="text-muted-foreground">Manage your budget categories</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const percentage = (category.spent / category.budget) * 100;
            const status =
              percentage >= 90 ? "danger" : percentage >= 70 ? "warning" : "success";

            return (
              <div
                key={category.id}
                className="rounded-lg border bg-card text-card-foreground shadow-sm p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">{category.name}</h3>
                  <div
                    className={`w-3 h-3 rounded-full ${
                      status === "danger"
                        ? "bg-red-500"
                        : status === "warning"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  />
                </div>
                <div className="space-y-3">
                  <Progress
                    value={percentage}
                    className={
                      status === "danger"
                        ? "text-red-500"
                        : status === "warning"
                        ? "text-yellow-500"
                        : "text-green-500"
                    }
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹{category.spent.toLocaleString()}</span>
                    <span>₹{category.budget.toLocaleString()}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {percentage.toFixed(1)}% used
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}