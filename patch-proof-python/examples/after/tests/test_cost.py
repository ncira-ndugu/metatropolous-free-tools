import unittest
from cost import total
class TestCost(unittest.TestCase):
    def test_total_with_shipping(self):self.assertEqual(total([10,20],5),35)
    def test_total_without_shipping(self):self.assertEqual(total([10,20],0),30)
