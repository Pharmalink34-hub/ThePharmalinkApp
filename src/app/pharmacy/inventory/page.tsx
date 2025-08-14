
"use client";

import Image from "next/image"
import { useState } from "react";
import {
  File,
  MoreHorizontal,
  PlusCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";


type Product = {
  id: string;
  name: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  price: string;
  stock: number;
  lastUpdated: string;
  image: string;
};

const initialProducts: Product[] = [
  {
    id: "prod-001",
    name: "Lisinopril 10mg Tablets",
    status: "In Stock",
    price: "$15.00",
    stock: 120,
    lastUpdated: "2023-07-12 10:42 AM",
    image: "https://placehold.co/64x64.png?text=L"
  },
  {
    id: "prod-002",
    name: "Metformin 500mg",
    status: "Out of Stock",
    price: "$8.50",
    stock: 0,
    lastUpdated: "2023-10-18 03:21 PM",
    image: "https://placehold.co/64x64.png?text=M"
  },
  {
    id: "prod-003",
    name: "Amoxicillin 250mg/5ml Suspension",
    status: "Low Stock",
    price: "$25.00",
    stock: 8,
    lastUpdated: "2023-11-29 08:15 AM",
    image: "https://placehold.co/64x64.png?text=A"
  },
   {
    id: "prod-004",
    name: "Atorvastatin 20mg",
    status: "In Stock",
    price: "$35.00",
    stock: 55,
    lastUpdated: "2023-12-01 11:00 AM",
    image: "https://placehold.co/64x64.png?text=A"
  },
   {
    id: "prod-005",
    name: "Albuterol Inhaler",
    status: "In Stock",
    price: "$45.99",
    stock: 30,
    lastUpdated: "2023-11-25 02:45 PM",
    image: "https://placehold.co/64x64.png?text=A"
  }
];


export default function InventoryPage() {
    const [products, setProducts] = useState(initialProducts);
    const [productToEdit, setProductToEdit] = useState<Product | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    const handleEditClick = (product: Product) => {
        setProductToEdit(product);
        setIsEditDialogOpen(true);
    };

    const handleSaveChanges = () => {
        if (!productToEdit) return;
        // In a real app, this would save to a database.
        // For this prototype, we'll just update the local state.
        setProducts(products.map(p => p.id === productToEdit.id ? productToEdit : p));
        toast({ title: "Product Updated", description: `${productToEdit.name} has been saved.`});
        setIsEditDialogOpen(false);
        setProductToEdit(null);
    }
    
    return (
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogDescription>Update the details for {productToEdit?.name}.</DialogDescription>
              </DialogHeader>
              {productToEdit && (
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" value={productToEdit.name} onChange={(e) => setProductToEdit({...productToEdit, name: e.target.value})} className="col-span-3"/>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="stock" className="text-right">Stock</Label>
                    <Input id="stock" type="number" value={productToEdit.stock} onChange={(e) => setProductToEdit({...productToEdit, stock: parseInt(e.target.value)})} className="col-span-3"/>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="price" className="text-right">Price</Label>
                    <Input id="price" value={productToEdit.price} onChange={(e) => setProductToEdit({...productToEdit, price: e.target.value})} className="col-span-3"/>
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">Status</Label>
                    <Select value={productToEdit.status} onValueChange={(value) => setProductToEdit({...productToEdit, status: value as Product['status']})}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="In Stock">In Stock</SelectItem>
                        <SelectItem value="Low Stock">Low Stock</SelectItem>
                        <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveChanges}>Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Tabs defaultValue="all">
            <div className="flex items-center">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">In Stock</TabsTrigger>
                <TabsTrigger value="low">Low Stock</TabsTrigger>
                <TabsTrigger value="archived">
                  Out of Stock
                </TabsTrigger>
              </TabsList>
              <div className="ml-auto flex items-center gap-2">
                <Button size="sm" variant="outline" className="h-8 gap-1">
                  <File className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Export
                  </span>
                </Button>
                <Button size="sm" className="h-8 gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Add Product
                  </span>
                </Button>
              </div>
            </div>
            <TabsContent value="all">
              <InventoryTable products={products} onEdit={handleEditClick} />
            </TabsContent>
            <TabsContent value="active">
              <InventoryTable products={products.filter(p => p.status === 'In Stock')} onEdit={handleEditClick} />
            </TabsContent>
             <TabsContent value="low">
              <InventoryTable products={products.filter(p => p.status === 'Low Stock')} onEdit={handleEditClick} />
            </TabsContent>
             <TabsContent value="archived">
              <InventoryTable products={products.filter(p => p.status === 'Out of Stock')} onEdit={handleEditClick} />
            </TabsContent>
          </Tabs>
        </main>
    )
}


const InventoryTable = ({products, onEdit}: {products: Product[], onEdit: (product: Product) => void}) => (
    <Card>
        <CardHeader>
            <CardTitle>Inventory</CardTitle>
            <CardDescription>
            Manage your medications and view their stock levels.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">
                    Price
                </TableHead>
                <TableHead className="hidden md:table-cell">
                    Stock
                </TableHead>
                <TableHead className="hidden md:table-cell">
                    Last Updated
                </TableHead>
                <TableHead>
                    <span className="sr-only">Actions</span>
                </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {products.map((product) => (
                <TableRow key={product.id}>
                    <TableCell className="hidden sm:table-cell">
                    <Image
                        alt="Product image"
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={product.image}
                        width="64"
                        data-ai-hint="medication bottle"
                    />
                    </TableCell>
                    <TableCell className="font-medium">
                    {product.name}
                    </TableCell>
                    <TableCell>
                    <Badge 
                        variant={product.status === 'Out of Stock' ? 'destructive' : product.status === 'Low Stock' ? 'secondary' : 'outline'}
                        className={product.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800' : ''}
                    >
                        {product.status}
                    </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                    {product.price}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                    {product.stock}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                    {product.lastUpdated}
                    </TableCell>
                    <TableCell>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button
                            aria-haspopup="true"
                            size="icon"
                            variant="ghost"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => onEdit(product)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
        <CardFooter>
            <div className="text-xs text-muted-foreground">
            Showing <strong>{products.length}</strong> of <strong>{products.length}</strong>{" "}
            products
            </div>
        </CardFooter>
    </Card>
)
